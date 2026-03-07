const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const app = express();
const port = parseInt(process.env.PORT) || 4000;
const cors = require('cors');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/run-tv-automation', (req, res) => {
    const { udid, appiumUrl } = req.body;
    console.log(`Received request to start automation for device: ${udid || 'default'}`);

    // Build maven command
    const args = ['test', '-Dtest=AndroidTVOnlyRunner'];
    if (udid) {
        args.push(`-DANDROID_TV_UDID=${udid}`);
    }
    if (appiumUrl) {
        args.push(`-DAPPIUM_URL=${appiumUrl}`);
    }

    const mvnProcess = spawn('mvn', args, {
        cwd: path.join(__dirname, '..'), // Run in the project root
        shell: true
    });

    res.writeHead(200, {
        'Content-Type': 'text/plain',
        'Transfer-Encoding': 'chunked'
    });

    mvnProcess.stdout.on('data', (data) => {
        const output = data.toString();
        process.stdout.write(output); // Log to node console
        res.write(output); // Stream to client
    });

    mvnProcess.stderr.on('data', (data) => {
        const output = data.toString();
        process.stderr.write(output);
        res.write(output);
    });

    mvnProcess.on('close', (code) => {
        console.log(`Maven process exited with code ${code}`);
        res.write(`\nProcess exited with code ${code}`);
        res.end();
    });

    mvnProcess.on('error', (err) => {
        console.error('Failed to start subprocess.', err);
        res.write(`\nFailed to start subprocess: ${err.message}`);
        res.end();
    });
});

const fs = require('fs');
const archiver = require('archiver');

app.post('/api/save-file', (req, res) => {
    const { filePath, content } = req.body;

    if (!filePath || !content) {
        return res.status(400).send('Missing filePath or content');
    }

    // Robust path resolution logic
    let absolutePath = filePath;
    if (!path.isAbsolute(filePath)) {
        // Strip leading ../ or ./ to normalize relative paths to project root
        // This handles both Docker (cwd=/app, input=../src) and Local (cwd=web-trigger, input=../src)
        const cleanPath = filePath.replace(/^(\.\.[\/\\])+/, '').replace(/^(\.[\/\\])+/, '');
        const projectRoot = path.join(__dirname, '..');
        absolutePath = path.join(projectRoot, cleanPath);
    }

    console.log(`Saving file to: ${absolutePath}`);

    // Ensure directory exists
    const dir = path.dirname(absolutePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFile(absolutePath, content, (err) => {
        if (err) {
            console.error('Error writing file:', err);
            return res.status(500).send('Error writing file: ' + err.message);
        }
        console.log('File saved successfully.');
        res.send('File saved successfully');
    });
});


// Read config for logging/debug purposes
const configPath = path.join(__dirname, '..', 'src', 'test', 'resources', 'config.json');
let config = {};
try {
    if (fs.existsSync(configPath)) {
        config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        console.log('Loaded config:', config);
    }
} catch (e) {
    console.error('Failed to load config.json', e);
}

app.get('/api/download-screenshots', (req, res) => {
    const screenshotsDir = path.join(__dirname, '..', 'screenshots');

    if (!fs.existsSync(screenshotsDir)) {
        return res.status(404).send('Screenshots directory not found. The automation may not have taken any screenshots yet.');
    }

    res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="automation-screenshots.zip"'
    });

    const archive = archiver('zip', {
        zlib: { level: 9 } // maximum compression
    });

    archive.on('error', function (err) {
        console.error('Archiver error:', err);
        if (!res.headersSent) {
            res.status(500).send({ error: err.message });
        }
    });

    archive.pipe(res);
    archive.directory(screenshotsDir, false);
    archive.finalize();
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Web trigger server running at http://0.0.0.0:${port}`);
});
