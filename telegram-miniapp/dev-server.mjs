import { createServer } from 'node:http';
import worker from './dist-worker.mjs';
const port = Number(process.env.PORT || 4177);
createServer(async (req,res) => {
  const request = new Request(`http://127.0.0.1:${port}${req.url}`, {method:req.method});
  const result = await worker.fetch(request);
  res.writeHead(result.status,Object.fromEntries(result.headers));
  if (result.body) for await (const chunk of result.body) res.write(chunk);
  res.end();
}).listen(port,'127.0.0.1',() => console.log('FORMA mini app preview at',port));
