import fs from 'fs';
import http from 'http';
// import zlib from 'zlib';
const port = 3000;

const server = http.createServer((req, res) => {
    const { url, method } = req;

    if (url === '/users' && method === 'GET') {

        const users = fs.createReadStream('users.json', 'utf-8');

        res.writeHead(200, { 'Content-Type': 'application/json' });
        users.pipe(res);

    } else if (url === '/users' && method === 'POST') {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        })
        req.on('end', () => {

            // Parse incoming user data
            const newUser = JSON.parse(body);

            // Read existing users from file
            const users = JSON.parse(fs.readFileSync('users.json', 'utf-8'));


            // Check if email already exists
            const exists = users.find((user) => user.email === newUser.email);
            if (exists) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'User already exists' }));
            }

            // Add new user to array
            users.push(newUser);

            // Write updated users back to file
            fs.writeFileSync('users.json', JSON.stringify(users, null, 2), 'utf-8');

            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'User added successfully' }));

        })

    } else if (url.startsWith(`/users/`) && method === 'GET') {
        const id = parseInt(url.split('/')[2]);

        // Reading Existing Users From File
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        })
        // Finding The User By ID
        const users = JSON.parse(fs.readFileSync('users.json', 'utf-8'));
        const user = users.find((user) => user.id === id);
        // If User Is Found, Return The User
        if (user) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(user));
        } else {
            // If User Is Not Found, Return 404 User Not Found
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'User Not Found' }))
        }
    } else if (url.startsWith('/users/') && method === 'PUT') {
        const id = parseInt(url.split('/')[2]);

        const users = JSON.parse(fs.readFileSync('users.json', 'utf-8'));
        const targetUser = users.find((user) => user.id === id);
        if (!targetUser) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'User not found' }));
        } else {
            let body = '';
            req.on('data', (chunk) => {
                body += chunk.toString();
            })
            req.on('end', () => {
                const updatedUser = JSON.parse(body);
                targetUser.name = updatedUser.name;
                targetUser.age = updatedUser.age;
                targetUser.email = updatedUser.email;

                fs.writeFileSync('users.json', JSON.stringify(users, null, 2), 'utf-8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'User updated successfully' }));
            })
        }

    } else if (url.startsWith('/users/') && method === 'DELETE') {
        const id = parseInt(url.split('/')[2]);

        const users = JSON.parse(fs.readFileSync('users.json', 'utf-8'));
        const exists = users.find((user) => user.id === id);
        if (!exists) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'User not found' }));
        } else {
            // Filter out the user with the given id
            const filteredUsers = users.filter(user => user.id !== id);

            // Write updated users back to file
            fs.writeFileSync('users.json', JSON.stringify(filteredUsers, null, 2), 'utf-8');

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'User deleted successfully' }));
        }

    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Page Not Found' }));
    }
})

server.listen(port, () => {
    console.log(`Server is running on ${port}`);
})