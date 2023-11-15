const { app, BrowserWindow, ipcMain } = require("electron");
const path = require('path');
const url = require('url');
const knex = require("knex");
const fs = require('fs');

// Specify the path to the database file
const dbPath = path.join(__dirname, 'database.sqlite');

// Check if the database file exists
if (!fs.existsSync(dbPath)) {
    // If the database file doesn't exist, create it and perform necessary setup
    const db = knex({
        client: 'sqlite3',
        connection: {
            filename: dbPath
        },
        useNullAsDefault: true,
    });

    // Create 'users' table
    db.schema.createTable('users', (table) => {
        table.increments('user_id').primary();
        table.string('user_fullname', 100).notNullable();
        table.string('user_name', 30).notNullable();
        table.string('user_password', 255).notNullable();
        table.datetime('user_created').defaultTo(db.fn.now()).notNullable();
    }).then(async () => {
        console.log('Users table created');

        // Insert the default record
        await db('users').insert({
            user_fullname: 'Super Admin',
            user_name: 'admin',
            user_password: 'password',
        });

        console.log('Default record inserted into Users table');
    }).catch((err) => {
        console.error('Error creating Users table:', err);
    });
}

// Electron app initialization
app.on("ready", () => {
	const { width, height } = electron.screen.getPrimaryDisplay().workAreaSize;

    let mainWindow = new BrowserWindow({ width: Math.round(width * 0.85), height: Math.round(height * 0.85), show: false });
    mainWindow.loadURL(url.format({
        pathname: path.join(__dirname, 'src/index.html'),
        protocol: 'file',
        slashes: true
    }));
    mainWindow.once("ready-to-show", () => { mainWindow.show() });

    // Event handler for mainWindowLoaded
    ipcMain.on("mainWindowLoaded", async function () {
        try {
            // Fetch data from the 'users' table and send it to the renderer process
            const rows = await db.select("*").from("users");
            mainWindow.webContents.send("resultSent", rows);
        } catch (error) {
            console.error('Error fetching data from Users table:', error);
        }
    });

	// Event handler for user authentication
    ipcMain.on('authenticateUser', async function (event, credentials) {
        try {
            const user = await db('users')
                .where({
                    user_name: credentials.user_name,
                    user_password: credentials.user_password,
                })
                .first();

            if (user) {
                // Authentication successful
                event.sender.send('authenticationResult', true);
            } else {
                // Authentication failed
                event.sender.send('authenticationResult', false);
            }
        } catch (error) {
            console.error('Error during user authentication:', error);
            event.sender.send(
                'authenticationResult',
                'An error occurred during user authentication. Please check the application logs.'
            );
        }
    });
});



app.on("window-all-closed", () => { app.quit() })
