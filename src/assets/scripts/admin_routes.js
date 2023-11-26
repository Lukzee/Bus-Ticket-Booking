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

        if (collapseRow) {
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
}


function callUpdateRouteForm() {
    // Use window.updateBusForm to access the exported function
    window.updateRouteForm();
}

function editOrDelete(evt){
    if (evt.target.classList.contains("edit-button")) {
        // Disable the button
        evt.target.disabled = true;
        evt.target.classList.add("disabled");

        const editRow = document.createElement("tr");
        editRow.innerHTML = `
        <td colspan="4">
            <form class="editRouteForm d-flex justify-content-between" action="${evt.target.dataset.link}" method="POST">
                <input type="hidden" id="routid" value="${evt.target.dataset.id}">
                <input type="text" class="form-control" id="cities" value="${evt.target.dataset.cities}">
                <input type="number" class="form-control cost" id="cost" value="${evt.target.dataset.cost}">        
           
                <div class="d-flex justify-content-between">
                    <button type="button" class="btn btn-success btn-sm" onclick="callUpdateRouteForm()">SUBMIT</button>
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