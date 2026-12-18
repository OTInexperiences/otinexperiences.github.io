require 'json'
require 'cgi'

module OTISearch
  LAYOUTS = %w[post page].freeze
  def self.plain(html)
    CGI.unescapeHTML(html.to_s.gsub(/<!--.*?-->/m, ' ').gsub(/<(script|style|nav|svg)\b[^>]*>.*?<\/\1\s*>/mi, ' ').gsub(/<[^>]*>/m, ' ')).gsub(/[[:space:]\u00a0]+/, ' ').strip
  end
  def self.entry(item, base)
    data = item.data
    return if data['search_exclude'] == true || !LAYOUTS.include?(data['layout']) || item.output_ext != '.html'
    return if item.url == '/404.html' || data['title'].to_s.strip.empty?
    html = item.output.to_s
    body = html[/<article\b[^>]*>(.*?)<\/article\s*>/mi, 1] || html[/<main\b[^>]*>(.*?)<\/main\s*>/mi, 1] || ''
    body = body.sub(/<footer\b[^>]*>.*? <\/footer\s*>/mix, ' ')
    type = case data['layout']
           when 'post' then 'Blog post'
           else 'Page'
           end
    { title: plain(data['title']), url: base + item.url, type: type,
      categories: Array(data['categories']).map(&:to_s), tags: Array(data['tags']).map(&:to_s),
      summary: plain(data['summary'] || data['description']), body: plain(body) }
  end
end

Jekyll::Hooks.register :site, :post_render do |site|
  index = site.pages.find { |page| page.url == '/search/index.json' }
  next unless index
  base = site.config['baseurl'].to_s.sub(%r{/+\z}, '')
  items = site.pages + site.collections.values.select { |c| c.metadata['output'] || c.label == 'posts' }.flat_map(&:docs)
  entries = items.filter_map { |item| OTISearch.entry(item, base) }.uniq { |entry| entry[:url] }
  index.output = JSON.generate(entries.sort_by { |entry| entry[:url] })
end
