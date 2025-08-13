let seats = JSON.parse(localStorage.getItem("seats")) || Array.from({length: 100}, (_, i) => ({
    seatNo: i+1, name: "", mobile: "", admissionDate: "", months: "", dueDate: "", fees: "", photo: ""
}));
let editIndex = null;

function renderSeats(){
    const grid = document.getElementById('seatGrid');
    grid.innerHTML = "";
    seats.sort((a,b) => {
        let aStatus = getStatus(a.dueDate);
        let bStatus = getStatus(b.dueDate);
        if(aStatus.priority !== bStatus.priority){
            return aStatus.priority - bStatus.priority;
        }
        return a.seatNo - b.seatNo;
    });
    seats.forEach((seat, index) => {
        let statusInfo = getStatus(seat.dueDate);
        let card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${seat.photo || 'https://via.placeholder.com/200'}" alt="Photo">
            <div class="details">
                <strong>Seat:</strong> ${seat.seatNo || ""}<br>
                <strong>Name:</strong> ${seat.name || ""}<br>
                <strong>Mobile:</strong> ${seat.mobile || ""}<br>
                <strong>Admission:</strong> ${seat.admissionDate || ""}<br>
                <strong>Months:</strong> ${seat.months || ""}<br>
                <strong>Due Date:</strong> ${seat.dueDate || ""}<br>
                <strong>Fees:</strong> ${seat.fees || ""}
            </div>
            <div class="status ${statusInfo.class}">${statusInfo.text}</div>
            <br>
            <button onclick="editSeat(${index})">Edit</button>
        `;
        grid.appendChild(card);
    });
}

function getStatus(dueDate){
    if(!dueDate) return {text: "", class: "", priority: 3};
    let today = new Date();
    let d = new Date(dueDate);
    let diffDays = Math.floor((d - today) / (1000*60*60*24));
    if(diffDays < 0){
        return {text: `Overdue ${Math.abs(diffDays)} days`, class: "overdue", priority: 1};
    } else if(diffDays <= 3){
        return {text: "Due Soon", class: "due-soon", priority: 2};
    }
    return {text: "", class: "", priority: 3};
}

function editSeat(index){
    editIndex = index;
    let seat = seats[index];
    document.getElementById('editName').value = seat.name || "";
    document.getElementById('editMobile').value = seat.mobile || "";
    document.getElementById('editAdmissionDate').value = seat.admissionDate || "";
    document.getElementById('editMonths').value = seat.months || "";
    document.getElementById('editFees').value = seat.fees || "";
    document.getElementById('editDueDate').value = seat.dueDate || "";
    document.getElementById('photoPreview').src = seat.photo || "";
    document.getElementById('editModal').style.display = 'flex';

    document.getElementById('editMonths').oninput = updateDueDate;
    document.getElementById('editAdmissionDate').oninput = updateDueDate;

    document.getElementById('editPhoto').onchange = function(e){
        let file = e.target.files[0];
        if(file){
            let reader = new FileReader();
            reader.onload = function(evt){
                document.getElementById('photoPreview').src = evt.target.result;
            }
            reader.readAsDataURL(file);
        }
    }
}

function updateDueDate(){
    let admission = document.getElementById('editAdmissionDate').value;
    let months = parseInt(document.getElementById('editMonths').value);
    if(admission && months){
        let ad = new Date(admission);
        ad.setMonth(ad.getMonth() + months);
        document.getElementById('editDueDate').value = ad.toISOString().split('T')[0];
    }
}

function saveSeat(){
    let seat = seats[editIndex];
    seat.name = document.getElementById('editName').value;
    seat.mobile = document.getElementById('editMobile').value;
    seat.admissionDate = document.getElementById('editAdmissionDate').value;
    seat.months = document.getElementById('editMonths').value;
    seat.fees = document.getElementById('editFees').value;
    seat.dueDate = document.getElementById('editDueDate').value;
    seat.photo = document.getElementById('photoPreview').src;

    localStorage.setItem("seats", JSON.stringify(seats));
    closeModal();
    renderSeats();
}

function deleteSeat(){
    if(confirm("Are you sure you want to delete this seat's data?")){
        seats[editIndex] = { seatNo: seats[editIndex].seatNo, name: "", mobile: "", admissionDate: "", months: "", dueDate: "", fees: "", photo: "" };
        localStorage.setItem("seats", JSON.stringify(seats));
        closeModal();
        renderSeats();
    }
}

function closeModal(){
    document.getElementById('editModal').style.display = 'none';
}

function showNotifications(){
    let today = new Date().toISOString().split('T')[0];
    let dueSoonList = [];
    let overdueList = [];

    seats.forEach(s => {
        if(s.dueDate){
            let diff = Math.floor((new Date(s.dueDate) - new Date(today)) / (1000*60*60*24));
            if(diff < 0){
                overdueList.push({ name: s.name || "Unknown", seat: s.seatNo, days: Math.abs(diff) });
            } else if(diff <= 3){
                dueSoonList.push({ name: s.name || "Unknown", seat: s.seatNo, days: diff });
            }
        }
    });

    if(dueSoonList.length > 0 || overdueList.length > 0){
        let html = `<h2>📢 Fee Alerts</h2>`;
        
        if(overdueList.length > 0){
            html += `<h3 style="color:white;background:#ff4d4d;padding:5px;border-radius:5px;">Overdue</h3><ul>`;
            overdueList.forEach(s => {
                html += `<li><strong>${s.name}</strong> (Seat ${s.seat}) - Overdue ${s.days} days</li>`;
            });
            html += `</ul>`;
        }
        
        if(dueSoonList.length > 0){
            html += `<h3 style="color:black;background:#ffcc00;padding:5px;border-radius:5px;">Due Soon</h3><ul>`;
            dueSoonList.forEach(s => {
                html += `<li><strong>${s.name}</strong> (Seat ${s.seat}) - Due in ${s.days} days</li>`;
            });
            html += `</ul>`;
        }
        
        html += `<button onclick='this.parentElement.parentElement.remove()'>Close</button>`;

        let modal = document.createElement('div');
        modal.className = 'modal notify-modal';
        modal.style.display = 'flex';
        modal.style.justifyContent = 'center';
        modal.style.alignItems = 'center';
        modal.innerHTML = `<div class='modal-content'>${html}</div>`;
        document.body.appendChild(modal);
    }
}

window.onload = () => {
    showNotifications();
    renderSeats();
}
