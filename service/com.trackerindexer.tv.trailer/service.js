var Service = require('webos-service');
var http = require('http');
var fs = require('fs');
var path = require('path');

var service = new Service('com.trackerindexer.tv.trailer');

var PORT = 8931;
var HOST = '127.0.0.1';

var server = null;
var page = null;
var keepAlive = null;

function readPage() {
  if (page === null) page = fs.readFileSync(path.join(__dirname, 'trailer.html'), 'utf8');
  return page;
}

function holdAlive() {
  if (keepAlive) return;
  try {
    service.activityManager.create('tracker-indexer-trailer', function (activity) {
      keepAlive = activity;
    });
  } catch (error) {
    console.error('trailer: sem activityManager, o serviço pode dormir antes da hora', error);
  }
}

function handle(request, response) {
  if (request.method !== 'GET') {
    response.writeHead(405);
    return response.end();
  }
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(readPage());
}

function startServer(done) {
  if (server) return done(null, PORT);

  var pending = http.createServer(handle);
  pending.on('error', function (error) {
    server = null;
    done(error, 0);
  });
  pending.listen(PORT, HOST, function () {
    server = pending;
    holdAlive();
    done(null, PORT);
  });
}

service.register('start', function (message) {
  startServer(function (error, port) {
    if (error) return message.respond({ returnValue: false, errorText: String(error.message || error) });
    message.respond({ returnValue: true, port: port });
  });
});
