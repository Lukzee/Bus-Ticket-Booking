// renderer.js
document.addEventListener('DOMContentLoaded', () => {
    const { ipcRenderer } = require('electron');

    // fetch all
    // ipcRenderer.send('fetchBuses');
    // ipcRenderer.send('fetchBooking');
    // ipcRenderer.send('fetchRoutes');

    // Handle the login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            // Send authentication request to the main process
            ipcRenderer.send('authenticateUser', { user_name: username, user_password: password });
        });
    }

    // Handle authentication result
    ipcRenderer.on('authenticationResult', function (event, result) {
        if (result === false) {
            // Display an error message for failed login
            const errorElement = document.getElementById('loginError');
            if (errorElement) {
                errorElement.innerText = 'Invalid username or password. Please try again.';
                errorElement.style.color = 'red';
            }
        } else {
            // Handle other cases (e.g., error during authentication)
            console.log(result);
        }
    });

    // Handle authentication success
    ipcRenderer.on('authenticationSuccess', function (event, result) {
        if (result) {
            localStorage.setItem('d_amin', result.user_fullname);
            // Redirect to the main application or perform necessary actions for successful login
            console.log('Authentication successful');
        }
    });



    // Add Bus
    const addBusForm = document.getElementById('addBusForm');
    if (addBusForm) {
        addBusForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const busData = {
                bus_no: document.getElementById('busnumber').value,
                bus_Pno: document.getElementById('platenumber').value,
                bus_seat: parseInt(document.getElementById('seats').value),
            };

            document.getElementById('bus_no-error').textContent = '';
            document.getElementById('bus_Pno-error').textContent = '';
            document.getElementById('seat-error').textContent = '';

            // Send addBus request to the main process
            ipcRenderer.send('addBus', busData);
        });
    }

    // Handle bus validation errors
    ipcRenderer.on('busValidationError', function (event, error) {
        const errorDiv = document.getElementById(`${error.field}-error`);
        errorDiv.textContent = error.message;
    });

    // Handle bus added success message
    ipcRenderer.on('busAdded', function (event, message) {
        // Send a message to the main process to show the success message box
        ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: message });

        ipcRenderer.send('fetchBuses');
    });

    // Add Route
    const addRouteForm = document.getElementById('addRouteForm');
    if (addRouteForm) {
        addRouteForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const routeData = {
                route_cities: document.getElementById('viaCities').value,
                route_step_cost: parseInt(document.getElementById('stepCost').value),
            };

            document.getElementById('error').textContent = '';

            // Send addRoute request to the main process
            ipcRenderer.send('addRoute', routeData);
        });
    }

    // Handle route validation errors
    ipcRenderer.on('routeValidationError', function (event, error) {
        const errorDiv = document.getElementById(`error`);
        errorDiv.textContent = error.message;
    });

    // Handle route added success message
    ipcRenderer.on('routeAdded', function (event, message) {
        // Send a message to the main process to show the success message box
        ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: message });

        ipcRenderer.send('fetchRoutes');
    });

    // Add Admin
    const addAdminForm = document.getElementById('addAdminForm');
    if (addAdminForm) {
        addAdminForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const passwordInput = this.elements.password;
            const confPasswordInput = this.elements.confPassword;
            const errorSpan = document.querySelector("#passwordErr");
            const cerrorSpan = document.querySelector("#confPassErr");
            errorSpan.innerText = "";
            cerrorSpan.innerText = "";

            if (passwordInput.value.length < 8) {
                errorSpan.innerText = "Password should be more than 8 characters";
            } else if(passwordInput.value !== confPasswordInput.value){
                cerrorSpan.innerText = "Confirm Password and Password values should be of same length";
            }

            const adminData = {
                firstName: document.querySelector('input[name="firstName"]').value,
                lastName: document.querySelector('input[name="lastName"]').value,
                username: document.querySelector('input[name="username"]').value,
                password: document.getElementById('password').value,
                confPassword: document.getElementById('confPassword').value,
            };

            // Send addAdmin request to the main process
            ipcRenderer.send('addAdmin', adminData);
        });
    }

    // Handle admin validation errors
    ipcRenderer.on('adminError', function (event, errorMessage) {
        const alertDiv = document.querySelector('.alert');
        alertDiv.classList.remove('alert-success');
        alertDiv.classList.add('alert-danger');
        alertDiv.innerHTML = `<strong>Error!</strong> ${errorMessage}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
        alertDiv.style.display = 'block';
    });

    // Handle admin added success message
    ipcRenderer.on('adminAdded', function (event, successMessage) {
        const alertDiv = document.querySelector('.alert');
        alertDiv.classList.remove('alert-danger');
        alertDiv.classList.add('alert-success');
        alertDiv.innerHTML = `<strong>Successful!</strong> ${successMessage}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
        alertDiv.style.display = 'block';
    });

    // Add Bookings
    const addBookingForm = document.getElementById('addBookingForm');
    if (addBookingForm) {
        addBookingForm.addEventListener('submit', function (event) {
            event.preventDefault(); // Prevent the default form submission behavior

            // Get form values
            const customer_name = document.getElementById('cname').value;
            const customer_number = document.getElementById('cphone').value;
            const customer_address = document.getElementById('caddress').value;
            const nok_name = document.getElementById('nokname').value;
            const nok_number = document.getElementById('nokphone').value;
            const nok_address = document.getElementById('nokaddress').value;
            const destination = document.getElementById('destinationSearch').value;
            const bus_no = document.getElementById('busSearch').value;
            const seat_no = parseInt(document.getElementById('seatInput').value);
            const trans_fee = parseInt(document.getElementById('bookAmount').value);

            // Perform form validation (add your validation logic here)

            // Send a request to the main process to insert the booking record
            ipcRenderer.send('insertBooking', {
                customer_name,
                customer_number,
                customer_address,
                nok_name,
                nok_number,
                nok_address,
                destination,
                bus_no,
                seat_no,
                trans_fee
            });
        });
    }

    // Event listener for bookingInserted
    ipcRenderer.on('bookingInserted', (event, response) => {
        if (response.success) {
            // Booking inserted successfully
            console.log('Booking inserted successfully with ID:', response.bookingData.id);
            
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Booking inserted successfully' });

            localStorage.setItem('newBooked', response.bookingData.id);

            // Extract date from booking_maked and format it
            const bookingDate = new Date(response.bookingData.booking_maked);
            const formattedBookingDate = bookingDate.toLocaleDateString();

            // Update the innerHTML properties
            document.getElementById('pnr').innerHTML = `${formattedBookingDate}-${response.bookingData.id}`;
            document.getElementById('cus-name').innerHTML = response.bookingData.customer_name;
            document.getElementById('cus-gsm').innerHTML = response.bookingData.customer_number;
            document.getElementById('cus-dest').innerHTML = response.bookingData.destination;
            document.getElementById('bus-num').innerHTML = response.bookingData.bus_no;
            document.getElementById('seat-num').innerHTML = response.bookingData.seat_no;
            document.getElementById('datetime').innerHTML = response.bookingData.booking_maked;

            // Clear the form
            document.getElementById('addBookingForm').reset();
            
            // Hide the booking modal
            $('#addModal').modal('hide');

            // Show the modal
            $('#btModal').modal('show');

            // Optionally, you can perform additional actions after successful booking insertion
            ipcRenderer.send('fetchBooking');
        } else {
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: `Error inserting booking record: ${response.error}` });

            // Optionally, you can show an error message or update UI accordingly
        }
    });



    // Function to display buses in the table
    function displayBuses(buses) {
        const allBusesTableBody = document.getElementById('allbuses');
        if (allBusesTableBody) {
            allBusesTableBody.innerHTML = ''; // Clear existing content

            // Loop through each bus and create a table row
            buses.forEach((bus, index) => {
                const row = document.createElement('tr');

                // Create table cells and populate with bus data
                const snCell = document.createElement('td');
                snCell.innerText = index + 1;

                const busNumberCell = document.createElement('td');
                busNumberCell.innerText = bus.bus_no;

                const plateNumberCell = document.createElement('td');
                plateNumberCell.innerText = bus.bus_Pno;

                const seatsCell = document.createElement('td');
                seatsCell.innerText = bus.bus_seat;

                const dateAddedCell = document.createElement('td');
                dateAddedCell.innerText = new Date(bus.bus_created).toLocaleDateString();

                const actionsCell = document.createElement('td');
                const editButton = document.createElement('button');
                editButton.className = 'button edit-button';
                editButton.innerText = 'Edit';
                editButton.setAttribute('data-link', ''); // Add your edit link here
                editButton.setAttribute('data-id', bus.id);
                editButton.setAttribute('data-busno', bus.bus_no);
                editButton.setAttribute('data-plateno', bus.bus_Pno);
                editButton.setAttribute('data-seatsno', bus.bus_seat);

                const deleteButton = document.createElement('button');
                deleteButton.className = 'button delete-button';
                deleteButton.innerText = 'Delete';
                deleteButton.setAttribute('data-bs-toggle', 'modal');
                deleteButton.setAttribute('data-bs-target', '#deleteModal');
                deleteButton.setAttribute('data-id', bus.id);

                // Append buttons to the actions cell
                actionsCell.appendChild(editButton);
                actionsCell.appendChild(deleteButton);

                // Append cells to the row
                row.appendChild(snCell);
                row.appendChild(busNumberCell);
                row.appendChild(plateNumberCell);
                row.appendChild(seatsCell);
                row.appendChild(dateAddedCell);
                row.appendChild(actionsCell);

                // Append row to the table body
                allBusesTableBody.appendChild(row);
            });

            // Check if DataTable is initialized
            if ($.fn.DataTable.isDataTable('.example')) {
                // $('.example').DataTable().destroy();
                $('.example').DataTable().clear();
                $('.example').DataTable().rows.add($(allBusesTableBody.innerHTML)).draw();
            } else {
            
                var table = $(".example").DataTable({
                    lengthChange: false,
                    dom: 'Bfrtip',
                    buttons: [
                        {
                            extend: 'pdf',
                            title: 'BORNO EXPRESS BUS LIST'
                        },
                        {
                            extend: 'excelHtml5',
                            title: 'BORNO EXPRESS BUS LIST'
                        },
                    ]
                });
            }
        }
    }

    // Event listener for displaying "No Buses Found" section
    ipcRenderer.on('displayNoBusesSection', function () {
        const noBusesSection = document.getElementById('noCustomers');
        const busStatusSection = document.getElementById('bus');

        if (noBusesSection) {
            noBusesSection.style.display = 'block';
            busStatusSection.style.display = 'none';
        }
    });

    // Event listener for displaying "Bus Status" section
    ipcRenderer.on('displayBusStatusSection', function () {
        const noBusesSection = document.getElementById('noCustomers');
        const busStatusSection = document.getElementById('bus');

        if (busStatusSection) {
            noBusesSection.style.display = 'none';
            busStatusSection.style.display = 'block';
        }
    });

    // Fetch all buses and display them
    ipcRenderer.on('allBuses', function (event, buses) {
        displayBuses(buses);

        // Check if the buses array is empty
        const busStatusSection = document.getElementById('bus');
        const noBusesSection = document.getElementById('noCustomers');

        if (busStatusSection) {
            if (buses.length === 0) {
                // Display the "No Buses Found" section
                noBusesSection.style.display = 'block';
                busStatusSection.style.display = 'none';
            } else {
                // Display the "Bus Status" section
                noBusesSection.style.display = 'none';
                busStatusSection.style.display = 'block';
            }
        }
    });

    // Function to display routes in the table
    function displayRoutes(routes) {
        const allRoutesTableBody = document.getElementById('allroutes');

        if (allRoutesTableBody) {
            allRoutesTableBody.innerHTML = ''; // Clear existing content

            // Loop through each route and create a table row
            routes.forEach((route, index) => {
                const row = document.createElement('tr');

                // Create table cells and populate with route data
                const snCell = document.createElement('td');
                snCell.innerText = index + 1;

                const cityCell = document.createElement('td');
                cityCell.innerText = route.route_cities;

                const costCell = document.createElement('td');
                costCell.innerText = `NGN ${route.route_step_cost}`;

                const actionsCell = document.createElement('td');
                const editButton = document.createElement('button');
                editButton.className = 'button edit-button';
                editButton.innerText = 'Edit';
                editButton.setAttribute('data-link', ''); // Add your edit link here
                editButton.setAttribute('data-id', route.id);
                editButton.setAttribute('data-cities', route.route_cities);
                editButton.setAttribute('data-cost', route.route_step_cost);

                // Append button to the actions cell
                actionsCell.appendChild(editButton);

                // Append cells to the row
                row.appendChild(snCell);
                row.appendChild(cityCell);
                row.appendChild(costCell);
                row.appendChild(actionsCell);

                // Append row to the table body
                allRoutesTableBody.appendChild(row);
            });

            // Check if DataTable is initialized
            if ($.fn.DataTable.isDataTable('.example')) {
                // $('.example').DataTable().destroy();
                $('.example').DataTable().clear();
                $('.example').DataTable().rows.add($(allRoutesTableBody.innerHTML)).draw();
            } else {
            
                var table = $(".example").DataTable({
                    lengthChange: false,
                    dom: 'Bfrtip',
                    buttons: [
                        {
                            extend: 'pdf',
                            title: 'BORNO EXPRESS ROUTE LIST'
                        },
                        {
                            extend: 'excelHtml5',
                            title: 'BORNO EXPRESS ROUTE LIST'
                        },
                    ]
                });
            }
        }
    }

    // Fetch all routes and display them
    ipcRenderer.on('allRoutes', function (event, routes) {
        displayRoutes(routes);
    });

    // Check if the element with ID 'bookingDet' exists
    const bookingDetElement = document.getElementById('bookingDet');
    if (bookingDetElement) {
        // Retrieve the value of the 'newBooked' key from localStorage
        const newBookedValue = localStorage.getItem('newBooked');

        if (newBookedValue) {
            // Fetch the booking record from the 'bookings' table using the value of 'newBooked'
            ipcRenderer.send('fetchBookingDetails', { bookingId: newBookedValue });

            // Event listener for fetching booking details
            ipcRenderer.once('bookingDetails', (event, bookingDetails) => {
                if (bookingDetails) {
                    // Extract date from booking_maked and format it
                    const bookingDate = new Date(bookingDetails.booking_maked);
                    const formattedBookingDate = bookingDate.toLocaleDateString();

                    // Display specific details in HTML elements
                    document.getElementById('ddate').innerHTML = formattedBookingDate;
                    document.getElementById('dpnr').innerHTML = `${formattedBookingDate}-${bookingDetails.id}`;
                    document.getElementById('dcname').innerHTML = bookingDetails.customer_name;
                    document.getElementById('dcont').innerHTML = bookingDetails.customer_number;
                    document.getElementById('ddest').innerHTML = bookingDetails.destination;
                    document.getElementById('dbnum').innerHTML = bookingDetails.bus_no;
                    document.getElementById('dsnum').innerHTML = bookingDetails.seat_no;
                } else {
                    console.error('Error fetching booking details');
                }
            });
        }
    }

    // Function to display bookings in the table
    function displayBookings(bookings) {
        const allBookingsTableBody = document.getElementById('allBooking');
        
        if (allBookingsTableBody) {
            allBookingsTableBody.innerHTML = ''; // Clear existing content
            
            // Loop through each booking and create a table row
            bookings.forEach((booking, index) => {
                const row = document.createElement('tr');

                // Create table cells and populate with booking data
                const bookingDate = new Date(booking.booking_maked);
                const formattedBookingDate = bookingDate.toLocaleDateString();

                const bookingSnCell = document.createElement('td');
                bookingSnCell.innerText = index + 1;

                const bookingIdCell = document.createElement('td');
                bookingIdCell.innerText = `${formattedBookingDate}-${booking.id}`;

                const customerNameCell = document.createElement('td');
                customerNameCell.innerText = booking.customer_name;

                const customerPhoneCell = document.createElement('td');
                customerPhoneCell.innerText = booking.customer_number;

                const busPlateNumberCell = document.createElement('td');
                busPlateNumberCell.innerText = booking.bus_no;

                const routeCell = document.createElement('td');
                routeCell.innerText = booking.destination;

                const bookedSeatsCell = document.createElement('td');
                bookedSeatsCell.innerText = booking.seat_no;

                const totalCostCell = document.createElement('td');
                totalCostCell.innerText = booking.trans_fee;

                const dateBookedCell = document.createElement('td');
                dateBookedCell.innerText = new Date(booking.booking_maked).toLocaleString();

                const actionsCell = document.createElement('td');
                const editButton = document.createElement('button');
                editButton.className = 'button btn-sm edit-button';
                editButton.innerText = 'Edit';
                editButton.setAttribute('data-link', ''); // Add your edit link here
                editButton.setAttribute('data-id', booking.id);
                editButton.setAttribute('data-name', booking.customer_name);
                editButton.setAttribute('data-phone', booking.customer_number);

                const deleteButton = document.createElement('button');
                deleteButton.className = 'button btn-sm delete-button';
                deleteButton.innerText = 'Delete';
                deleteButton.setAttribute('data-bs-toggle', 'modal');
                deleteButton.setAttribute('data-bs-target', '#deleteModal');
                deleteButton.setAttribute('data-id', booking.id);

                // Append buttons to the actions cell
                actionsCell.appendChild(editButton);
                actionsCell.appendChild(deleteButton);

                // Append cells to the row
                row.appendChild(bookingSnCell);
                row.appendChild(bookingIdCell);
                row.appendChild(customerNameCell);
                row.appendChild(customerPhoneCell);
                row.appendChild(busPlateNumberCell);
                row.appendChild(routeCell);
                row.appendChild(bookedSeatsCell);
                row.appendChild(totalCostCell);
                row.appendChild(dateBookedCell);
                row.appendChild(actionsCell);

                // Append row to the table body
                allBookingsTableBody.appendChild(row);
            });

            // Check if DataTable is initialized
            if ($.fn.DataTable.isDataTable('.example')) {
                // $('.example').DataTable().destroy();
                $('.example').DataTable().clear();
                $('.example').DataTable().rows.add($(allBookingsTableBody.innerHTML)).draw();
            } else {
            
                var table = $(".example").DataTable({
                    lengthChange: false,
                    dom: 'Bfrtip',
                    buttons: [
                        {
                            extend: 'pdf',
                            title: 'BORNO EXPRESS BOOKING LIST'
                        },
                        {
                            extend: 'excelHtml5',
                            title: 'BORNO EXPRESS BOOKING LIST'
                        },
                    ]
                });
            }
        }
    }

    // Event listener for displaying "No Bookings Found" section
    ipcRenderer.on('displayNoBookingsSection', function () {
        const noBookingsSection = document.getElementById('noCustomers');
        const bookingsStatusSection = document.getElementById('booking');

        if (noBookingsSection) {
            noBookingsSection.style.display = 'block';
            bookingsStatusSection.style.display = 'none';
        }
    });

    // Event listener for displaying "Bookings Status" section
    ipcRenderer.on('displayBookingsStatusSection', function () {
        const noBookingsSection = document.getElementById('noCustomers');
        const bookingsStatusSection = document.getElementById('booking');

        if (bookingsStatusSection) {
            noBookingsSection.style.display = 'none';
            bookingsStatusSection.style.display = 'block';
        }
    });

    // Fetch all bookings and display them
    ipcRenderer.on('allBookings', function (event, bookings) {
        displayBookings(bookings);

        // Check if the bookings array is empty
        const noBookingsSection = document.getElementById('noCustomers');
        const bookingsStatusSection = document.getElementById('booking');

        if (bookingsStatusSection) {
            if (bookings.length === 0) {
                // Display the "No Bookings Found" section
                noBookingsSection.style.display = 'block';
                bookingsStatusSection.style.display = 'none';
            } else {
                // Display the "Bookings Status" section
                noBookingsSection.style.display = 'none';
                bookingsStatusSection.style.display = 'block';
            }
        }
    });

    // fetch current admin
    const cur_adm = document.querySelectorAll('.cur_adm');
    if (cur_adm) {
        cur_adm.forEach(adspan => {
            adspan.textContent = localStorage.getItem('d_amin');
        });
    }

    // Fetch dashboard data when the renderer process is loaded
    ipcRenderer.send('fetchDashboardData');

    // Listen for the dashboardData event
    ipcRenderer.on('dashboardData', (event, data) => {
        // Update HTML elements with the received data
        let dcon = document.getElementById('today_bookings');
        if (dcon) {
            document.getElementById('today_bookings').setAttribute('data-target', data.todayBookings);
            document.getElementById('today_earnings').setAttribute('data-target', data.todayEarnings);
            document.getElementById('total_earnings').setAttribute('data-target', data.totalEarnings);
            document.getElementById('total_admins').setAttribute('data-target', data.totalAdmins);
        }
        
        let dcon2 = document.getElementById('total_bookings');
        if (dcon2) {
            document.getElementById('total_bookings').setAttribute('data-target', data.totalBookings);
            document.getElementById('total_route').setAttribute('data-target', data.totalRoutes);
            document.getElementById('total_bus').setAttribute('data-target', data.totalBuses);
        }
    });

    // fetch all admin
    const adminContainer = document.getElementById('admin');
    if (adminContainer) {
        // Handle the response with user data
        ipcRenderer.on('resultSent', (event, users) => {
            // Clear existing content
            adminContainer.innerHTML = '';

            // Loop through each user and create the admin item
            users.forEach(user => {
                const adminItem = document.createElement('div');
                adminItem.classList.add('info-box', 'admin-item');

                const profilePic = document.createElement('img');
                profilePic.src = '../assets/img/user-profile-min.png';
                profilePic.height = '100';
                profilePic.alt = 'Profile Pic';

                const username = document.createElement('h4');
                username.innerText = user.user_name; // Change to the actual property name

                const bio = document.createElement('p');
                bio.classList.add('bio');
                bio.innerText = user.user_fullname; // Change to the actual property name

                // Append elements to the admin item
                adminItem.appendChild(profilePic);
                adminItem.appendChild(username);
                adminItem.appendChild(bio);

                // Append admin item to the container
                adminContainer.appendChild(adminItem);
            });
        });
    }



    // Handle the bus update form submission
    function updateBusForm() {
        const busId = document.getElementById('busId').value;
        const busNo = document.getElementById('busno').value;
        const busPno = document.getElementById('plateno').value;
        const busSeat = document.getElementById('seatsno').value;

        // Send bus update request to the main process
        ipcRenderer.send('updateBus', { busId, busNo, busPno, busSeat });
    }

    // Handle bus update result
    ipcRenderer.on('updateBusResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Bus update successful' });
    
            ipcRenderer.send('fetchBuses');
        } else {
            // Display an error message or perform necessary actions for failed update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: 'Bus update failed' });
        }
    });

    // Handle the Route update form submission
    function updateRouteForm() {
        const routid = document.getElementById('routid').value;
        const cities = document.getElementById('cities').value;
        const cost = document.getElementById('cost').value;

        // Send bus update request to the main process
        ipcRenderer.send('updateRoute', { routid, cities, cost });
    }

    // Handle Route update result
    ipcRenderer.on('updateRouteResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Route update successful' });
    
            ipcRenderer.send('fetchRoutes');
        } else {
            // Display an error message or perform necessary actions for failed update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: 'Route update failed' });
        }
    });


    // Handle the booking update form submission
    function updateBookingForm() {
        const bookid = document.getElementById('bookid').value;
        const bookcname = document.getElementById('bookcname').value;
        const bookcphone = document.getElementById('bookcphone').value;

        // Send bus update request to the main process
        ipcRenderer.send('updateBooking', { bookid, bookcname, bookcphone });
    }

    // Handle booking update result
    ipcRenderer.on('updateBookingsResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Booking update successful' });
    
            ipcRenderer.send('fetchBooking');
        } else {
            // Display an error message or perform necessary actions for failed update
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: 'Booking update failed' });
        }
    });

    

    // Handle the bus deletion form submission
    const delete_form = document.getElementById('delete-form');
    if (delete_form) {
        delete_form.addEventListener('submit', function (event) {
            event.preventDefault();

            const busIdToDelete = document.getElementById('delete-id').value;

            // Send bus deletion request to the main process
            ipcRenderer.send('deleteBus', busIdToDelete);
        });
    }

    // Handle bus deletion result
    ipcRenderer.on('deleteBusResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful deletion
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Bus deletion successful' });
    
            ipcRenderer.send('fetchBuses');
        } else {
            // Display an error message or perform necessary actions for failed deletion
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: 'Bus deletion failed' });
        }
        $('#deleteModal').modal('hide');
    });
    
    // Handle the booking deletion form submission
    const Booking_delete_form = document.getElementById('Booking_delete-form');
    if (Booking_delete_form) {
        Booking_delete_form.addEventListener('submit', function (event) {
            event.preventDefault();

            const bookingIdToDelete = document.getElementById('delete-id').value;

            // Send booking deletion request to the main process
            ipcRenderer.send('deleteBooking', bookingIdToDelete);
        });
    }

    // Handle booking deletion result
    ipcRenderer.on('deleteBookingResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful deletion
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'info', buttons: ['OK'], title: 'Success', message: 'Booking deletion successful' });
    
            ipcRenderer.send('fetchBooking');
        } else {
            // Display an error message or perform necessary actions for failed deletion
            // Send a message to the main process to show the success message box
            ipcRenderer.send('showMessageBox', { type: 'error', buttons: ['OK'], title: 'Error', message: 'Booking deletion failed' });
        }
        $('#deleteModal').modal('hide');
    });




    // Trigger the 'mainWindowLoaded' event when the renderer process is loaded
    window.addEventListener('DOMContentLoaded', () => {
        ipcRenderer.send('mainWindowLoaded');
    });

    // Export the updateBusForm function for use in other scripts
    window.updateBusForm = updateBusForm;
    // Export the updateRouteForm function for use in other scripts
    window.updateRouteForm = updateRouteForm;
    // Export the updateBookingForm function for use in other scripts
    window.updateBookingForm = updateBookingForm;

    // Additions for suggesting routes and bus IDs
    const destinationSearch = document.getElementById('destinationSearch');
    const busSearch = document.getElementById('busSearch');
    const busnoSearch = document.getElementById('bus-no');

    if (destinationSearch) {
        destinationSearch.addEventListener('input', function (event) {
            listenForSearches(event);
        });
    }

    if (busSearch) {
        busSearch.addEventListener('input', function (event) {
            listenForSearches(event);
        });
    }

    if (busnoSearch) {
        busnoSearch.addEventListener('input', function (event) {
            listenForSearches(event);
        });
    }

    function listenForSearches(evt) {
        const searchInput = evt.target;

        if (searchInput.id === 'destinationSearch') {
            showDestinationSuggestions(searchInput);
        } else if (searchInput.id === 'busSearch') {
            showBusSuggestions(searchInput);
        } else if (searchInput.id === 'bus-no') {
            showBusSuggestions2(searchInput);
        }
    }

    function showDestinationSuggestions(searchInput) {
        const userInput = searchInput.value;
    
        // Send a request to the main process to fetch route suggestions from SQLite
        ipcRenderer.send('searchRoutes', userInput);
    
        // Listen for the response from the main process
        ipcRenderer.once('routeSuggestions', (event, suggestions) => {
            // Display the suggestions in your UI (e.g., dropdown or autocomplete)
            // For example, you can update the DOM with the suggestions
            // Clear previous suggestions
            clearSuggestions('destinationSuggestions');
    
            // Append new suggestions to the suggestion list
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.innerText = suggestion.route_cities;
                suggestionItem.addEventListener('click', () => {
                    // Handle the selection of a suggestion (e.g., fill the input field)
                    searchInput.value = suggestion.route_cities;
                    bookAmount.value = suggestion.route_step_cost;
                    // Optionally, you can store the selected route ID in a data attribute
                    searchInput.dataset.id = suggestion.id;
                    // Clear the suggestion list
                    clearSuggestions('destinationSuggestions');
                });
    
                document.getElementById('destinationSuggestions').appendChild(suggestionItem);
            });
        });
    }
    
    function clearSuggestions(containerId) {
        const suggestionContainer = document.getElementById(containerId);
        if (suggestionContainer) {
            suggestionContainer.innerHTML = ''; // Clear existing suggestions
        }
    }

    function showBusSuggestions(searchInput) {
        const userInput = searchInput.value;
    
        // Send a request to the main process to fetch bus suggestions from SQLite
        ipcRenderer.send('searchBuses', userInput);
    
        // Listen for the response from the main process
        ipcRenderer.once('busSuggestions', (event, suggestions) => {
            // Display the suggestions in your UI (e.g., dropdown or autocomplete)
            // For example, you can update the DOM with the suggestions
            // Clear previous suggestions
            clearSuggestions('busSuggestions');
    
            // Append new suggestions to the suggestion list
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.innerText = suggestion.bus_no;
                suggestionItem.addEventListener('click', () => {
                    // Handle the selection of a suggestion (e.g., fill the input field)
                    searchInput.value = suggestion.bus_no;
                    // Optionally, you can store the selected bus ID in a data attribute
                    searchInput.dataset.id = suggestion.id;

                    // Retrieve the number of seats for the selected bus
                    const selectedBusSeats = suggestion.bus_seat;

                    // Disable seats greater than the number of seats for the selected bus
                    disableSeatsGreaterThan(selectedBusSeats);

                    // Check and update seat availability based on bookings
                    checkAndUpdateSeatAvailability(suggestion.bus_no);
                    
                    // Clear the suggestion list
                    clearSuggestions('busSuggestions');
                });
    
                document.getElementById('busSuggestions').appendChild(suggestionItem);
            });
        });
    }

    function showBusSuggestions2(searchInput) {
        const userInput = searchInput.value;
    
        // Send a request to the main process to fetch bus suggestions from SQLite
        ipcRenderer.send('searchBuses', userInput);
    
        // Listen for the response from the main process
        ipcRenderer.once('busSuggestions', (event, suggestions) => {
            // Display the suggestions in your UI (e.g., dropdown or autocomplete)
            // For example, you can update the DOM with the suggestions
            // Clear previous suggestions
            clearSuggestions('busSuggestions');
    
            // Append new suggestions to the suggestion list
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.innerText = suggestion.bus_no;
                suggestionItem.addEventListener('click', () => {
                    // Handle the selection of a suggestion (e.g., fill the input field)
                    searchInput.value = suggestion.bus_no;
                    // Optionally, you can store the selected bus ID in a data attribute
                    searchInput.dataset.id = suggestion.id;

                    // Retrieve the number of seats for the selected bus
                    const selectedBusSeats = suggestion.bus_seat;

                    // Disable seats greater than the number of seats for the selected bus
                    disableSeatsGreaterThan(selectedBusSeats);

                    // Check and update seat availability based on bookings
                    checkAndUpdateSeatAvailability2(suggestion.bus_no);
                    
                    // Clear the suggestion list
                    clearSuggestions('busSuggestions');
                });
    
                document.getElementById('busSuggestions').appendChild(suggestionItem);
            });
        });
    }

    function disableSeatsGreaterThan(selectedBusSeats) {
        // Get all seat elements
        const seatElements = document.querySelectorAll('[id^="seat-"]');
    
        seatElements.forEach((seatElement) => {
            const seatNumber = parseInt(seatElement.dataset.name);
            seatElement.classList.remove('notAvailable', 'disabled');
            if (seatNumber > selectedBusSeats) {
                // Disable seats greater than the number of seats for the selected bus
                seatElement.classList.add('notAvailable', 'disabled');
            }
        });
    }

    // Function to check and update seat availability based on bookings
    function checkAndUpdateSeatAvailability(busNo) {
        // Send a request to the main process to fetch booked seats for the selected bus
        const busDest = document.getElementById('destinationSearch').value;
        ipcRenderer.send('fetchBookedSeats', { busNo, busDest });

        // Listen for the response from the main process
        ipcRenderer.once('bookedSeats', (event, bookedSeats) => {
            // Update seat availability based on booked seats
            updateSeatAvailability(bookedSeats);
        });
    }

    // Function to check and update seat availability based on bookings
    function checkAndUpdateSeatAvailability2(busNo) {
        // Send a request to the main process to fetch booked seats for the selected bus
        const bdatetime = document.getElementById('bdatetime').value;
        ipcRenderer.send('fetchBookedRecords', { busNo, bdatetime });

        // Listen for the response from the main process
        ipcRenderer.once('bookedRecords', (event, bookedSeats) => {
            // Add 'notAvailable' class to booked seats
            bookedSeats.forEach((bookedSeat) => {
                const seatElement = document.getElementById(`seat-${bookedSeat.seat_no}`);
                if (seatElement) {
                    seatElement.classList.add('notAvailable');
                }
            });

            if (bookedSeats.length === 0) {
                document.getElementById('noBookedRes').style.display = 'block';
            } else {
                document.getElementById('noBookedRes').style.display = 'none';
                document.getElementById('ddate').innerHTML = bdatetime;

                const allBookingsTableBody = document.getElementById('busBooking');
        
                if (allBookingsTableBody) {
                    allBookingsTableBody.innerHTML = ''; // Clear existing content
                    
                    // Loop through each booking and create a table row
                    bookedSeats.forEach((booking, index) => {
                        const row = document.createElement('tr');

                        // Create table cells and populate with booking data
                        const bookingSnCell = document.createElement('td');
                        bookingSnCell.innerText = index + 1;

                        const customerNameCell = document.createElement('td');
                        customerNameCell.innerText = booking.customer_name;

                        const customerPhoneCell = document.createElement('td');
                        customerPhoneCell.innerText = booking.customer_number;

                        const busPlateNumberCell = document.createElement('td');
                        busPlateNumberCell.innerText = booking.bus_no;

                        const routeCell = document.createElement('td');
                        routeCell.innerText = booking.destination;

                        const bookedSeatsCell = document.createElement('td');
                        bookedSeatsCell.innerText = booking.seat_no;

                        const totalNokNameCell = document.createElement('td');
                        totalNokNameCell.innerText = booking.nok_name;

                        const dateNokNumCell = document.createElement('td');
                        dateNokNumCell.innerText = booking.nok_number;
                        
                        // Append cells to the row
                        row.appendChild(bookingSnCell);
                        row.appendChild(customerNameCell);
                        row.appendChild(customerPhoneCell);
                        row.appendChild(busPlateNumberCell);
                        row.appendChild(routeCell);
                        row.appendChild(bookedSeatsCell);
                        row.appendChild(totalNokNameCell);
                        row.appendChild(dateNokNumCell);

                        // Append row to the table body
                        allBookingsTableBody.appendChild(row);
                    });
                }
            }
        });
    }

    // Function to update seat availability based on booked seats
    function updateSeatAvailability(bookedSeats) {
        // Add 'notAvailable' class to booked seats
        bookedSeats.forEach((bookedSeat) => {
            const seatElement = document.getElementById(`seat-${bookedSeat.seat_no}`);
            if (seatElement) {
                seatElement.classList.add('notAvailable');
            }
        });

        // Selecting Seats
        const seatDiagram = document.querySelector("#seatsDiagram");
        seatDiagram.addEventListener("click", selectSeat);
    }
});

function selectSeat(evt) {
    let selected_id;
    if (evt.target.nodeName == "TD" && !evt.target.className.includes("space") && !evt.target.className.includes("notAvailable")) {
        if(!selected_id || evt.target.dataset.name === selected_id) {
            selected_id = evt.target.dataset.name;
            evt.target.classList.toggle("selected");

            if(!evt.target.className.includes("selected")) {
                selected_id = "";
            }

            seatInput.value = selected_id;
        }
    }
}