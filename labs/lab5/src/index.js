const path = require('node:path');
const { createServer } = require('./server');

const port = Number(process.env.PORT) || 3000;
const server = createServer({
  publicDir: path.join(process.cwd(), 'public')
});

server.listen(port, () => {
  console.log(`Recipe app running at http://localhost:${port}`);
});
