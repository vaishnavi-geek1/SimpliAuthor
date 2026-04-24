import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, '../node_modules/tinymce');
const destDir = path.join(__dirname, '../public/tinymce');

function copyTinyMCE() {
    try {
        if (!fs.existsSync(srcDir)) {
            console.error('TinyMCE not found in node_modules. Please run: npm install tinymce');
            return;
        }

        console.log('Copying TinyMCE from node_modules to public...');
        
        // Remove existing destination directory to ensure clean copy
        if (fs.existsSync(destDir)) {
            fs.rmSync(destDir, { recursive: true, force: true });
        }

        // Copy everything
        fs.cpSync(srcDir, destDir, { recursive: true });
        
        console.log('TinyMCE assets successfully copied to public/tinymce');
    } catch (err) {
        console.error('Error copying TinyMCE assets:', err);
        process.exit(1);
    }
}

copyTinyMCE();
