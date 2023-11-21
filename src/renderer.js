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



    // Function to display buses in the table
    function displayBuses(buses) {
        const allBusesTableBody = document.getElementById('allbuses');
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

        noBusesSection.style.display = 'none';
        busStatusSection.style.display = 'block';
    });

    // Fetch all buses and display them
    ipcRenderer.on('allBuses', function (event, buses) {
        displayBuses(buses);

        // Check if the buses array is empty
        const busStatusSection = document.getElementById('bus');
        const noBusesSection = document.getElementById('noCustomers');

        if (buses.length === 0) {
            // Display the "No Buses Found" section
            noBusesSection.style.display = 'block';
            busStatusSection.style.display = 'none';
        } else {
            // Display the "Bus Status" section
            noBusesSection.style.display = 'none';
            busStatusSection.style.display = 'block';
        }
    });



    // Handle the bus update form submission
    const updateBusForm = document.getElementById('updateBusForm');
    if (updateBusForm) {
        updateBusForm.addEventListener('submit', function (event) {
            event.preventDefault();
            console.log('yes')
            const busId = document.getElementById('busId').value;
            const busNo = document.getElementById('busno').value;
            const busPno = document.getElementById('plateno').value;
            const busSeat = document.getElementById('seatsno').value;

            // Send bus update request to the main process
            ipcRenderer.send('updateBus', { busId, busNo, busPno, busSeat });
        });
    }

    // Handle bus update result
    ipcRenderer.on('updateBusResult', function (event, result) {
        if (result === true) {
            // Display success message or perform necessary actions for successful update
            console.log('Bus update successful');
        } else {
            // Display an error message or perform necessary actions for failed update
            console.log('Bus update failed');
        }
    });

    


    // Trigger the 'mainWindowLoaded' event when the renderer process is loaded
    window.addEventListener('DOMContentLoaded', () => {
        ipcRenderer.send('mainWindowLoaded');
    });
});