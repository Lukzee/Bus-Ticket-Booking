const { app, BrowserWindow, ipcMain, screen } = require("electron"); // Include 'screen'
const path = require('path');
const url = require('url');
const knex = require("knex");
const fs = require('fs');

// Specify the path to the database file
const dbPath = path.join(__dirname, 'database.sqlite');

// create database and perform necessary setup
const db = knex({
	client: 'sqlite3',
	connection: {
		filename: dbPath
	},
	useNullAsDefault: true,
});

// Check if the 'users' table exists
db.schema.hasTable('users').then((usersTableExists) => {
	if (!usersTableExists) {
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
}).catch((err) => {
    console.error('Error checking if Users table exists:', err);
});

// Check if the 'buses' table exists
db.schema.hasTable('buses').then((busesTableExists) => {
	if (!busesTableExists) {
		// Create 'buses' table
		db.schema.createTable('buses', (table) => {
			table.increments('id').primary();
			table.string('bus_no', 30).notNullable();
			table.string('bus_Pno', 20).notNullable();
			table.integer('bus_seat').notNullable();
			table.datetime('bus_created').defaultTo(db.fn.now()).notNullable();
		}).then(() => {
			console.log('Buses table created');
		}).catch((err) => {
			console.error('Error creating Buses table:', err);
		});
	}
}).catch((err) => {
    console.error('Error checking if buses table exists:', err);
});

// Check if the 'routes' table exists
db.schema.hasTable('routes').then((routesTableExists) => {
	if (!routesTableExists) {
		// Create 'buses' table
		db.schema.createTable('routes', (table) => {
			table.increments('id').primary();
			table.string('route_cities', 255).notNullable();
			table.integer('route_step_cost').notNullable();
			table.datetime('route_created').defaultTo(db.fn.now()).notNullable();
		}).then(() => {
			console.log('Routes table created');

			// Insert records if the table is empty
			db('routes').count('* as count').first().then((rowCount) => {
				if (rowCount.count === 0) {
					// Insert records for cities from all the 36 states in Nigeria excluding Borno with a dummy cost
					const cities = [
						'Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Kaduna', 'Enugu',
						'Calabar', 'Owerri', 'Abeokuta', 'Jos', 'Uyo', 'Sokoto',
						'Benin City', 'Aba', 'Warri', 'Akure', 'Bauchi', 'Makurdi', 'Oshogbo',
						'Katsina', 'Ado Ekiti', 'Ilorin', 'Minna', 'Gombe', 'Onitsha', 'Awka',
						'Abakaliki', 'Yenagoa', 'Yola', 'Jalingo', 'Lafia', 'Lokoja'
					];
					const dummyCost = 5000; // Change this to your desired dummy cost

					const insertPromises = cities.map((city) => {
						return db('routes').insert({
							route_cities: city,
							route_step_cost: dummyCost,
						});
					});

					Promise.all(insertPromises).then(() => {
						console.log('Records inserted into Routes table');
					}).catch((err) => {
						console.error('Error inserting records into Routes table:', err);
					});
				}
			}).catch((err) => {
				console.error('Error counting rows in Routes table:', err);
			});
		}).catch((err) => {
			console.error('Error creating Routes table:', err);
		});
	}
}).catch((err) => {
    console.error('Error checking if routes table exists:', err);
});

// Check if the 'bookings' table exists
db.schema.hasTable('bookings').then((bookingsTableExists) => {
	if (!bookingsTableExists) {
		// Create 'bookings' table
		db.schema.createTable('bookings', (table) => {
			table.increments('id').primary();
			table.string('customer_name', 255).notNullable();
			table.string('customer_number', 15).notNullable();
			table.string('customer_address', 255).notNullable();
			table.string('nok_name', 255).notNullable();
			table.string('nok_number', 15).notNullable();
			table.string('nok_address', 255).notNullable();
			table.string('destination', 100).notNullable();
			table.string('bus_no', 50).notNullable();
			table.integer('seat_no').notNullable();
			table.integer('trans_fee').notNullable();
			table.datetime('booking_maked').defaultTo(db.fn.now()).notNullable();
		}).then(() => {
			console.log('Bookings table created');
		}).catch((err) => {
			console.error('Error creating Bookings table:', err);
		});
	}
}).catch((err) => {
    console.error('Error checking if bookings table exists:', err);
});


// Electron app initialization
app.on("ready", async () => {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize; // Change 'electron.screen' to 'screen'

    let mainWindow = new BrowserWindow({
		width: Math.round(width * 0.85),
		height: Math.round(height * 0.85),
		show: false,
		webPreferences: {
            nodeIntegration: true, // Enable Node.js integration
            contextIsolation: false, // Disable context isolation
        },
	});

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

            // Fetch all buses and send them to the renderer process
            const buses = await db.select('*').from('buses');
            mainWindow.webContents.send('allBuses', buses);

			// Check if the buses array is empty
            if (buses.length === 0) {
                // Display the "No Buses Found" section
                mainWindow.webContents.send('displayNoBusesSection');
            } else {
                // Display the "Bus Status" section
                mainWindow.webContents.send('displayBusStatusSection');
            }

            // Fetch all bookings and send them to the renderer process
            const bookings = await db.select('*').from('bookings').orderBy('id', 'desc');
            mainWindow.webContents.send('allBookings', bookings);

			// Check if the bookings array is empty
            if (bookings.length === 0) {
                // Display the "No Bookings Found" section
                mainWindow.webContents.send('displayNoBookingsSection');
            } else {
                // Display the "Bookings Status" section
                mainWindow.webContents.send('displayBookingsStatusSection');
            }

			// Fetch all routes and send them to the renderer process
            const routes = await db.select('*').from('routes').orderBy('route_cities', 'asc');
            mainWindow.webContents.send('allRoutes', routes);
        } catch (error) {
            console.error('Error fetching data from Users table:', error);
        }
    });

    // Event handler for fetching Buses
    ipcMain.on('fetchBuses', async function (event, credentials) {
        // Fetch all buses and send them to the renderer process
		const buses = await db.select('*').from('buses');
		mainWindow.webContents.send('allBuses', buses);

		// Check if the buses array is empty
		if (buses.length === 0) {
			// Display the "No Buses Found" section
			mainWindow.webContents.send('displayNoBusesSection');
		} else {
			// Display the "Bus Status" section
			mainWindow.webContents.send('displayBusStatusSection');
		}
    });

    // Event handler for fetching Routes
    ipcMain.on('fetchRoutes', async function (event, credentials) {
        // Fetch all routes and send them to the renderer process
		const routes = await db.select('*').from('routes').orderBy('route_cities', 'asc');
		mainWindow.webContents.send('allRoutes', routes);
    });
	
    // Event handler for fetching bookings
    ipcMain.on('fetchBooking', async function (event, credentials) {
        // Fetch all bookings and send them to the renderer process
		const bookings = await db.select('*').from('bookings').orderBy('id', 'desc');
		mainWindow.webContents.send('allBookings', bookings);

		// Check if the bookings array is empty
		if (bookings.length === 0) {
			// Display the "No Bookings Found" section
			mainWindow.webContents.send('displayNoBookingsSection');
		} else {
			// Display the "Bookings Status" section
			mainWindow.webContents.send('displayBookingsStatusSection');
		}
    });

    // Event handler for user authentication
    ipcMain.on('authenticateUser', async function (event, credentials) {
        try {
            const user = await db('users')
				.select('user_fullname')
                .where({
                    user_name: credentials.user_name,
                    user_password: credentials.user_password,
                })
                .first();

            if (user) {
                // Authentication successful
				event.sender.send('authenticationSuccess', user);

				// Load the admin dashboard page
				mainWindow.loadURL(url.format({
					pathname: path.join(__dirname, 'src/admin/dashboard.html'),
					protocol: 'file',
					slashes: true
				}));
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

	// Add Bus
	ipcMain.on('addBus', async function (event, busData) {
		try {
			// Check if bus_no already exists
			const existingBusNo = await db('buses').where('bus_no', busData.bus_no).first();
			if (existingBusNo) {
				event.sender.send('busValidationError', { field: 'bus_no', message: 'Bus Number already exists' });
				return;
			}

			// Check if bus_Pno already exists
			const existingBusPno = await db('buses').where('bus_Pno', busData.bus_Pno).first();
			if (existingBusPno) {
				event.sender.send('busValidationError', { field: 'bus_Pno', message: 'Plate Number already exists' });
				return;
			}

			const busPnoRegex = /^[A-Z]{3}-\d{3}[A-Z]{2}$|^[A-Z]{3}-\d{4}[A-Z]{2}$/;
			// Validate if bus_Pno matches the regex
			if (!busPnoRegex.test(busData.bus_Pno)) {
				event.sender.send('busValidationError', { field: 'bus_Pno', message: 'Invalid Plate Number format' });
				return;
			}

			// If all validations pass, insert the bus data
			await db('buses').insert({
				bus_no: busData.bus_no,
				bus_Pno: busData.bus_Pno,
				bus_seat: busData.bus_seat,
			});

			// Fetch the updated list of buses from the database
			const updatedBuses = await db.select('*').from('buses');

			// Trigger the 'allBuses' event with the updated bus data
			mainWindow.webContents.send('allBuses', updatedBuses);
	
			// Check if the buses array is empty
			if (updatedBuses.length === 0) {
				// Display the "No Buses Found" section
				mainWindow.webContents.send('displayNoBusesSection');
			} else {
				// Display the "Bus Status" section
				mainWindow.webContents.send('displayBusStatusSection');
			}

			event.sender.send('busAdded', 'Bus added successfully');
		} catch (error) {
			console.error('Error adding bus:', error);
			event.sender.send('busValidationError', 'An error occurred while adding the bus');
		}
	});

	// Add Route
	ipcMain.on('addRoute', async function (event, routeData) {
		try {
			// Check if route cities already exist
			const existingRoute = await db('routes').where('route_cities', routeData.route_cities).first();
			if (existingRoute) {
				event.sender.send('routeValidationError', { field: 'viaCities', message: 'Route already exists' });
				return;
			}

			// If all validations pass, insert the route data
			await db('routes').insert({
				route_cities: routeData.route_cities,
				route_step_cost: routeData.route_step_cost,
			});

			// Fetch the updated list of routes from the database
			const updatedRoutes = await db.select('*').from('routes').orderBy('route_cities', 'asc');

			// Trigger the 'allRoutes' event with the updated route data
			mainWindow.webContents.send('allRoutes', updatedRoutes);

			event.sender.send('routeAdded', 'Route added successfully');
		} catch (error) {
			console.error('Error adding route:', error);
			event.sender.send('routeValidationError', 'An error occurred while adding the route');
		}
	});

	// Add Admin
	ipcMain.on('addAdmin', async function (event, adminData) {
		try {
			// Check if the username already exists
			const existingUsername = await db('users').where('user_name', adminData.username).first();
			if (existingUsername) {
				event.sender.send('adminError', 'Username already exists');
				return;
			}

			// If the username is unique, insert the admin data
			await db('users').insert({
				user_fullname: `${adminData.firstName} ${adminData.lastName}`,
				user_name: adminData.username,
				user_password: adminData.password,
			});

			// Emit success event
			event.sender.send('adminAdded', 'Account created successfully');
		} catch (error) {
			console.error('Error adding admin:', error);
			// Emit error event
			event.sender.send('adminError', 'An error occurred while adding the admin');
		}
	});

	// Event handler for updating bus
    ipcMain.on('updateBus', async function (event, busData) {
        try {
            // Perform validations and update bus record in the 'buses' table
            // Replace this with your actual validation logic
            const validationResult = validateBusData(busData);
            
            if (validationResult === true) {
                await db('buses')
                    .where('id', busData.busId)
                    .update({
                        bus_no: busData.busNo,
                        bus_Pno: busData.busPno,
                        bus_seat: busData.busSeat,
                    });

                event.sender.send('updateBusResult', true);
            } else {
                event.sender.send('updateBusResult', false, validationResult);
            }
        } catch (error) {
            console.error('Error during bus update:', error);
            event.sender.send(
                'updateBusResult',
                'An error occurred during bus update. Please check the application logs.'
            );
        }
    });

	// Event handler for updating routes
    ipcMain.on('updateRoute', async function (event, routeData) {
        try {
			await db('routes')
				.where('id', routeData.routid)
				.update({
					route_cities: routeData.cities,
					route_step_cost: routeData.cost,
				});

			event.sender.send('updateRouteResult', true);
        } catch (error) {
            console.error('Error during routes update:', error);
            event.sender.send(
                'updateRouteResult',
                'An error occurred during routes update. Please check the application logs.'
            );
        }
    });

	// Event handler for updating booking
    ipcMain.on('updateBooking', async function (event, routeData) {
        try {
			await db('bookings')
				.where('id', routeData.bookid)
				.update({
					customer_name: routeData.bookcname,
					customer_number: routeData.bookcphone,
				});

			event.sender.send('updateBookingsResult', true);
        } catch (error) {
            console.error('Error during routes update:', error);
            event.sender.send(
                'updateBookingsResult',
                'An error occurred during routes update. Please check the application logs.'
            );
        }
    });

	// Event handler for deleting bus
	ipcMain.on('deleteBus', async function (event, busIdToDelete) {
		try {
			// Check if the bus ID exists before attempting to delete
			const busExists = await db('buses').where('id', busIdToDelete).first();

			if (busExists) {
				await db('buses').where('id', busIdToDelete).del();
				event.sender.send('deleteBusResult', true);
			} else {
				event.sender.send('deleteBusResult', false, 'Bus ID not found.');
			}
		} catch (error) {
			console.error('Error during bus deletion:', error);
			event.sender.send(
				'deleteBusResult',
				'An error occurred during bus deletion. Please check the application logs.'
			);
		}
	});
	
	// Event handler for deleting booking
	ipcMain.on('deleteBooking', async function (event, bookingIdToDelete) {
		try {
			// Check if the booking ID exists before attempting to delete
			const bookingExists = await db('bookings').where('id', bookingIdToDelete).first();

			if (bookingExists) {
				await db('bookings').where('id', bookingIdToDelete).del();
				event.sender.send('deleteBookingResult', true);
			} else {
				event.sender.send('deleteBookingResult', false, 'Booking ID not found.');
			}
		} catch (error) {
			console.error('Error during booking deletion:', error);
			event.sender.send(
				'deleteBookingResult',
				'An error occurred during booking deletion. Please check the application logs.'
			);
		}
	});

	// Handle the 'searchRoutes' event from the renderer process
	ipcMain.on('searchRoutes', async (event, userInput) => {
		try {
			// Perform a case-insensitive search in the 'routes' table based on the 'route_cities' column
			const suggestions = await db('routes')
				.select('id', 'route_cities', 'route_step_cost')
				.where('route_cities', 'like', `%${userInput}%`)
				.limit(5); // Limit the number of suggestions

			// Send the suggestions back to the renderer process
			event.sender.send('routeSuggestions', suggestions);
		} catch (error) {
			console.error('Error searching for routes:', error);
			// Handle the error and send an empty array or an error message back to the renderer process
			event.sender.send('routeSuggestions', []);
		}
	});

	// Handle the 'searchBuses' event from the renderer process
	ipcMain.on('searchBuses', async (event, userInput) => {
		try {
			// Perform a case-insensitive search in the 'buses' table based on the 'bus_no' column
			const suggestions = await db('buses')
				.select('id', 'bus_no', 'bus_seat')
				.where('bus_no', 'like', `%${userInput}%`)
				.limit(5); // Limit the number of suggestions

			// Send the suggestions back to the renderer process
			event.sender.send('busSuggestions', suggestions);
		} catch (error) {
			console.error('Error searching for buses:', error);
			// Handle the error and send an empty array or an error message back to the renderer process
			event.sender.send('busSuggestions', []);
		}
	});

	// Event listener for inserting booking record
	ipcMain.on('insertBooking', async (event, bookingData) => {
		try {
			// Insert booking record into the 'bookings' table
			const [bookingId] = await db('bookings').insert({
				...bookingData,
				booking_maked: db.fn.now(),
			});

			console.log('Booking record inserted successfully with ID:', bookingId);

			// Retrieve the inserted booking record including the booking_maked field
			const insertedBooking = await db('bookings')
				.select('*')
				.where('id', bookingId)
				.first();
			
			// Fetch all bookings and send them to the renderer process
            const bookings = await db.select('*').from('bookings').orderBy('id', 'desc');
            mainWindow.webContents.send('allBookings', bookings);

			// Check if the bookings array is empty
            if (bookings.length === 0) {
                // Display the "No Bookings Found" section
                mainWindow.webContents.send('displayNoBookingsSection');
            } else {
                // Display the "Bookings Status" section
                mainWindow.webContents.send('displayBookingsStatusSection');
            }

			// Optionally, you can send a success message or update UI in the renderer process
			event.sender.send('bookingInserted', { success: true, bookingData: insertedBooking });
		} catch (error) {
			console.error('Error inserting booking record:', error);

			// Optionally, you can send an error message or update UI in the renderer process
			event.sender.send('bookingInserted', { success: false, error: error.message });
		}
	});

	// fetch booked seats
	ipcMain.on('fetchBookedSeats', async (event, { busNo, busDest }) => {
		try {
			const currentDate = new Date();
			// Calculate a date 90 minutes ago
			const ninetyMinutesAgo = new Date(currentDate.getTime() - 90 * 60 * 1000);
	
			// Fetch booked seats for the selected bus on the current day
			const bookedSeats = await db('bookings')
				.distinct('seat_no')
				.where({
					bus_no: busNo,
					destination: busDest,
				})
				.andWhere('booking_maked', '>', ninetyMinutesAgo.toISOString().slice(0, 19).replace('T', ' '));
	
			// Send the booked seats back to the renderer process
			event.sender.send('bookedSeats', bookedSeats);
		} catch (error) {
			console.error('Error fetching booked seats:', error);
			// Handle the error and send an empty array or an error message back to the renderer process
			event.sender.send('bookedSeats', []);
		}
	});

	// Fetch booked records
	ipcMain.on('fetchBookedRecords', async (event, { busNo, bdatetime }) => {
		try {
			// Fetch booked seats for the selected bus on the current day
			const bookedRecords = await db('bookings')
				.select('*')
				.where('bus_no', busNo)
				.andWhere('booking_maked', 'like', `${bdatetime}%`);

			// Send the booked records back to the renderer process
			event.sender.send('bookedRecords', bookedRecords);
		} catch (error) {
			console.error('Error fetching booked records:', error);
			// Handle the error and send an empty array or an error message back to the renderer process
			event.sender.send('bookedRecords', []);
		}
	});

	// Event listener for fetching booking details
	ipcMain.on('fetchBookingDetails', async (event, { bookingId }) => {
		try {
			// Fetch the booking details from the 'bookings' table based on the provided bookingId
			const bookingDetails = await db('bookings')
				.select('*')
				.where('id', bookingId)
				.first();

			// Send the booking details back to the renderer process
			event.sender.send('bookingDetails', bookingDetails);
		} catch (error) {
			console.error('Error fetching booking details:', error);
			// Handle the error and send an empty object or an error message back to the renderer process
			event.sender.send('bookingDetails', {});
		}
	});

	ipcMain.on('fetchDashboardData', async (event) => {
		try {
			const currentDate = new Date();
			const todayStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 0, 0, 0, 0);
			const todayEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1, 0, 0, 0, 0);
	
			// Fetch counts and totals from the database
			const todayBookings = await db('bookings')
				.count('id as count')
				.whereBetween('booking_maked', [todayStart.toISOString(), todayEnd.toISOString()])
				.first();
	
			const totalBookings = await db('bookings')
				.count('id as count')
				.first();
	
			const todayEarnings = await db('bookings')
				.sum('trans_fee as total')
				.whereBetween('booking_maked', [todayStart.toISOString(), todayEnd.toISOString()])
				.first();
	
			const totalEarnings = await db('bookings')
				.sum('trans_fee as total')
				.first();
	
			const totalBuses = await db('buses')
				.count('id as count')
				.first();
	
			const totalRoutes = await db('routes')
				.count('id as count')
				.first();
	
			const totalAdmins = await db('users')
				.count('user_id as count')
				.first();
	
			// Send the data to the renderer process
			event.sender.send('dashboardData', {
				todayBookings: todayBookings.count,
				totalBookings: totalBookings.count,
				todayEarnings: todayEarnings.total || 0,
				totalEarnings: totalEarnings.total || 0,
				totalBuses: totalBuses.count,
				totalRoutes: totalRoutes.count,
				totalAdmins: totalAdmins.count,
			});
		} catch (error) {
			console.error('Error fetching dashboard data:', error);
			// Handle the error and send an empty object or an error message back to the renderer process
			event.sender.send('dashboardData', {});
		}
	});
});

// Additional validation function for bus data
function validateBusData(busData) {
    // Replace this with your actual validation logic
    if (busData.busNo.length === 0) {
        return 'Bus number is required.';
    }

    if (busData.busPno.length === 0) {
        return 'Bus plate number is required.';
    }

    // Add your regex validation for bus plate number here
    const busPnoRegex = /^[A-Z]{3}-\d{3}[A-Z]{2}$|^[A-Z]{3}-\d{4}[A-Z]{2}$/;
    if (!busPnoRegex.test(busData.busPno)) {
        return 'Invalid bus plate number format.';
    }

    if (isNaN(busData.busSeat) || busData.busSeat <= 0) {
        return 'Invalid number of seats.';
    }

    return true; // Validation passed
}

// Handle window-all-closed event
app.on("window-all-closed", () => { app.quit() });
