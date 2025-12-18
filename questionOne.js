import fs from 'fs';
import zlib from 'zlib';

// 1. Use a readable stream to read a file in schunks and log each chunk.
let readStream = fs.createReadStream('Files/big.txt');
readStream.on('data', (chunk) => {
    console.log(chunk.toString());
    console.log('--------------------------------');
})

readStream.on('end', () => {
    console.log('File Reading Is Completed')
})

// 2. Use readable and writable streams to copy content from one file to another.

let writeStream = fs.createWriteStream('Files/bigTextCopy.txt');
readStream.on('data', (chunk) => {
    writeStream.write(chunk);
})

readStream.on('end', () => {
    console.log('File Copying Completed')
})

// 3. Create a pipeline that reads a file, compresses it, and writes it to another file.
const gzip = zlib.createGzip();
writeStream = fs.createWriteStream('Files/bigTextCopy.txt.gz');

readStream.pipe(gzip).pipe(writeStream);
console.log('File Compressing Completed');