const http = require('http');

// Esta será nuestra "Base de Datos" en memoria.
// Al ser un taller de 4 horas, un arreglo simple es perfecto.
let graduados = [];

const server = http.createServer((req, res) => {
    // Evitar problemas de CORS
    res.setHeader('Access-Control-Allow-Origin', '*');

    // ---------------------------------------------------------
    // RUTA 1: LA PANTALLA DEL PROYECTOR (Frontend HTML)
    // ---------------------------------------------------------
    if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        // Un HTML muy estilo "Terminal Hacker"
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Operación Riego - Graduados</title>
                <style>
                    body { background-color: #0d1117; color: #58a6ff; font-family: monospace; text-align: center; padding: 50px; }
                    h1 { color: #58a6ff; font-size: 3.5em; text-transform: uppercase; margin-bottom: 10px; }
                    h2 { color: #8b949e; font-size: 1.5em; font-weight: normal; margin-top: 0; margin-bottom: 40px; }
                    ul { list-style: none; padding: 0; font-size: 2.5em; display: inline-block; text-align: left; }
                    li { margin: 15px 0; color: #3fb950; animation: fadeIn 0.5s; }
                    @keyframes fadeIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
                </style>
            </head>
            <body>
                <h1>👨‍💻 Terminal de Control 👩‍💻</h1>
                <h2>Vigilantes en Línea: <span id="contador">0</span></h2>
                <ul id="lista"></ul>
                
                <script>
                    let count = 0;
                    // Esta magia hace que la pantalla se actualice sola cada 2 segundos 
                    // sin que tú tengas que recargar la página en el proyector.
                    setInterval(async () => {
                        try {
                            const res = await fetch('/api/alumnos');
                            const data = await res.json();
                            if (data.length > count) {
                                document.getElementById('contador').textContent = data.length;
                                const ul = document.getElementById('lista');
                                for (let i = count; i < data.length; i++) {
                                    const li = document.createElement('li');
                                    li.textContent = '✅ ' + data[i];
                                    ul.appendChild(li);
                                }
                                count = data.length;
                            }
                        } catch(e) {}
                    }, 2000);
                </script>
            </body>
            </html>
        `);
    }
    // ---------------------------------------------------------
    // RUTA 2: LA API QUE DEVUELVE LA LISTA (Para el Frontend)
    // ---------------------------------------------------------
    else if (req.method === 'GET' && req.url === '/api/alumnos') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(graduados));
    }
    // ---------------------------------------------------------
    // RUTA 3: DONDE DISPARAN LOS ALUMNOS (El Webhook final)
    // ---------------------------------------------------------
    else if (req.method === 'POST' && req.url === '/graduar') {
        let body = '';
        
        // Recibir los datos del curl
        req.on('data', chunk => { body += chunk.toString(); });
        
        req.on('end', () => {
            let nombre = "Desconocido";
            
            // Extraer el nombre si lo mandan como x-www-form-urlencoded (alumno=Alanz)
            if (body.includes('alumno=')) {
                nombre = body.split('alumno=')[1].split('&')[0];
                // Limpiar espacios y caracteres raros
                nombre = decodeURIComponent(nombre).replace(/\+/g, ' ');
            }
            
            // Si el nombre no está vacío y no está ya en la lista, lo agregamos
            if (nombre && nombre !== "Desconocido" && !graduados.includes(nombre)) {
                graduados.push(nombre);
            }

            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('\\n=====================================\\n✅ ¡ACCESO CONCEDIDO, ' + nombre.toUpperCase() + '!\\nTu nombre esta en el proyector.\\n=====================================\\n');
        });
    } 
    // Si entran a cualquier otra ruta
    else {
        res.writeHead(404);
        res.end('Not found');
    }
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log("Leaderboard activo en el puerto " + PORT);
});