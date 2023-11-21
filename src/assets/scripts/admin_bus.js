const resultRows = document.querySelectorAll("tbody tr");
const editBtns = document.querySelectorAll(".edit-button");
const deleteBtns = document.querySelectorAll(".delete-button");
const table = document.querySelector("table");

// resultRows.forEach(row => 
//     // row.addEventListener("click", editOrDelete)  
//     console.log('clicked')
// );

// if(table)
// {
//     table.addEventListener("click", collapseForm);
// }

// const table = document.querySelector("table");

document.addEventListener('click', function (event) {
    const targetClassList = event.target.classList;

    if (targetClassList.contains('edit-button') || targetClassList.contains('delete-button')) {
        editOrDelete(event);
    } else if (targetClassList.contains('btn-close')) {
        collapseForm(event);
    }
});


function collapseForm(evt) {
    if (evt.target.className.includes("btn-close")) {
        const collapseRow = evt.target.closest("tr");

        // Find the previous row
        const previousRow = collapseRow.previousElementSibling;

        if (previousRow) {
            // Find and undisable the edit button
            const editBtn = previousRow.querySelector(".edit-button");
            if (editBtn) {
                editBtn.disabled = false;
                editBtn.classList.remove("disabled");
            }
        }

        // Remove the collapsed row
        collapseRow.remove();
    }
}

function editOrDelete(evt) {
    if (evt.target.classList.contains("edit-button")) {
        // Disable the button
        evt.target.disabled = true;
        evt.target.classList.add("disabled");

        const editRow = document.createElement("tr");
        editRow.innerHTML = `
            <td colspan="6">
                <form id="updateBusForm" class="editRouteForm d-flex justify-content-between">
                    <input type="hidden" id="busId" value="${evt.target.dataset.id}">
                    <input type="text" class="form-control" id="busno" value="${evt.target.dataset.busno}">
                    <input type="text" class="form-control" id="plateno" value="${evt.target.dataset.plateno}">
                    <input type="text" class="form-control" id="seatsno" value="${evt.target.dataset.seatsno}">

                    <div class="d-flex justify-content-between">
                        <button type="submit" class="btn btn-success btn-sm" name="edit">SUBMIT</button>
                        <button type="button" class="btn-close align-self-center"></button>
                    </div>
                </form>
            </td>
        `;

        // Append the new row after the current one
        evt.target.closest('tr').insertAdjacentElement('afterend', editRow);
    } else if (evt.target.classList.contains("delete-button")) {
        const deleteInput = document.querySelector("#delete-id");
        deleteInput.value = evt.target.dataset.id;
    }
}