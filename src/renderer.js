// renderer.js
document.addEventListener('DOMContentLoaded', () => {
    const { ipcRenderer } = require('electron');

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
        if (result === true) {
            // Redirect to the main application or perform necessary actions for successful login
            console.log('Authentication successful');
        } else if (result === false) {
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
        alert(message); // Display a success message (you can customize this)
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
        alert(message); // Display a success message (you can customize this)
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

    // Hide the alert on close button click
    document.addEventListener('click', function (event) {
        if (event.target.classList.contains('btn-close')) {
            const alertDiv = document.querySelector('.alert');
            alertDiv.style.display = 'none';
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
        }
    }

    // Event listener for displaying "No Buses Found" section
    ipcRenderer.on('displayNoBusesSection', function () {
        const noBusesSection = document.getElementById('noCustomers');
        const busStatusSection = document.getElementById('bus');

        noBusesSection.style.display = 'block';
        busStatusSection.style.display = 'none';
    });

    // Event listener for displaying "Bus Status" section
    ipcRenderer.on('displayBusStatusSection', function () {
        const noBusesSection = document.getElementById('noCustomers');
        const busStatusSection = document.getElementById('bus');

        if (noBusesSection) {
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
        }
    }

    // Fetch all routes and display them
    ipcRenderer.on('allRoutes', function (event, routes) {
        displayRoutes(routes);
    });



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
            alert('Bus update successful');
            location.reload();
        } else {
            // Display an error message or perform necessary actions for failed update
            alert('Bus update failed');
        }
    });

    // Handle the bus update form submission
    function updateRouteForm() {
        const routid = document.getElementById('routid').value;
        const cities = document.getElementById('cities').value;
        const cost = document.getElementById('cost').value;

        // Send bus update request to the main process
        ipcRenderer.send('updateRoute', { routid, cities, cost });
    }

    // Handle bus update result
    ipcRenderer.on('updateRouteResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful update
            alert('Route update successful');
            location.reload();
        } else {
            // Display an error message or perform necessary actions for failed update
            alert('Route update failed');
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
            alert('Bus deletion successful');
            location.reload();
        } else {
            // Display an error message or perform necessary actions for failed deletion
            alert('Bus deletion failed');
        }
    });




    // Trigger the 'mainWindowLoaded' event when the renderer process is loaded
    window.addEventListener('DOMContentLoaded', () => {
        ipcRenderer.send('mainWindowLoaded');
    });

    // Export the updateBusForm function for use in other scripts
    window.updateBusForm = updateBusForm;
    // Export the updateRouteForm function for use in other scripts
    window.updateRouteForm = updateRouteForm;
});