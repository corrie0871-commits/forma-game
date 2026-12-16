const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
http.createServer((req,res)=>{
  let file=new URL(req.url,'http://localhost').pathname.replace(/^\/forma-game\//,'/')
  if(file==='/')file='/index.html'
  const ext=path.extname(file)
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png'}
  if(!mime[ext]||!/^\/(game\/|docs\/)?[\w.-]+$/.test(file)){res.writeHead(404).end();return}
  fs.readFile(path.join(root,file),(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[ext],'Cache-Control':'no-store'}).end(data))
}).listen(4176,'127.0.0.1',()=>console.log('http://127.0.0.1:4176/forma-game/'))
