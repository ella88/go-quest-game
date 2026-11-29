# Tiny static server for local testing: ruby tools/serve.rb  -> http://127.0.0.1:8765
require 'webrick'
root = File.expand_path('..', __dir__)
types = { '.html' => 'text/html; charset=utf-8', '.js' => 'application/javascript; charset=utf-8', '.css' => 'text/css; charset=utf-8', '.png' => 'image/png' }
s = WEBrick::HTTPServer.new(Port: 8765, BindAddress: '127.0.0.1', AccessLog: [])
s.mount_proc('/') do |req, res|
  path = req.path == '/' ? '/index.html' : req.path
  f = File.join(root, path)
  if File.file?(f) && File.expand_path(f).start_with?(root)
    res.body = File.binread(f)
    res['Content-Type'] = types[File.extname(f)] || 'application/octet-stream'
    res['Cache-Control'] = 'no-store'
  else
    res.status = 404
  end
end
trap('INT') { s.shutdown }
s.start
