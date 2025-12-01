document.addEventListener('DOMContentLoaded', () => {
    const username = document.getElementById('username');
    const seatNo = document.getElementById('seatNo');
    const submitBtn = document.getElementById('bookBtn');
    const ticketList = document.getElementById('ticketList');
    const findSlot = document.getElementById('findSlot');
    const API_URL = 'https://crudcrud.com/api/ce4e96271a874cd981994198ef06831f/Movieticket';
    let ticketsCache = [];

    function renderTickets(tickets) {
        ticketList.innerHTML = '';
        tickets.forEach(ticket => {
            const li = document.createElement('li');
            const info = document.createElement('span');
            info.textContent = `Username: ${ticket.username}, Seat No: ${ticket.seatNo}`;

            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.style.marginLeft = '8px';
            editBtn.addEventListener('click', () => {
                username.value = ticket.username;
                seatNo.value = ticket.seatNo;
                editingId = ticket._id;
                submitBtn.textContent = 'Update';
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.marginLeft = '4px';
            deleteBtn.addEventListener('click', async () => {
                if (!confirm('Delete this ticket?')) return;
                try {
                    await axios.delete(`${API_URL}/${ticket._id}`);
                    await fetchAndRender();
                } catch (err) {
                    console.error('Error deleting ticket:', err);
                }
            });

            li.appendChild(info);
            li.appendChild(editBtn);
            li.appendChild(deleteBtn);
            ticketList.appendChild(li);
        });
    }

    async function fetchAndRender() {
        try {
            const res = await axios.get(API_URL);
            console.log('Data retrieved successfully:', res.data);
            ticketsCache = res.data || [];
            renderTickets(ticketsCache);
        } catch (err) {
            console.error('Error retrieving data:', err);
        }
    }

    // Find Slot filter: show only matching seatNo, show "Not found" if empty result,
    // and restore full list when input is cleared.
    if (findSlot) {
        findSlot.addEventListener('input', () => {
            const q = findSlot.value.trim();
            if (!q) {
                renderTickets(ticketsCache);
                return;
            }
            const filtered = ticketsCache.filter(t => String(t.seatNo) === q);
            if (filtered.length === 0) {
                ticketList.innerHTML = '';
                const li = document.createElement('li');
                li.textContent = 'Not found';
                ticketList.appendChild(li);
            } else {
                renderTickets(filtered);
            }
        });
    }

    let editingId = null;

    async function submitForm(e) {
        e.preventDefault();
        if (!username || !seatNo) return;
        const userData = {
            username: username.value.trim(),
            seatNo: seatNo.value.trim()
        };
        localStorage.setItem('userData', JSON.stringify(userData));
        try {
            // Fetch current tickets to validate seat uniqueness
            const existingRes = await axios.get(API_URL);
            const duplicate = existingRes.data.find(t => t.seatNo === userData.seatNo && t._id !== editingId);
            if (duplicate) {
                alert('Seat number already booked. Choose another seat.');
                return;
            }

            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, userData);
                console.log('Data updated successfully');
                editingId = null;
                submitBtn.textContent = 'Book Now';
            } else {
                const postRes = await axios.post(API_URL, userData);
                console.log('Data submitted successfully:', postRes.data);
            }
            // After creating/updating, re-fetch and render list and clear inputs
            await fetchAndRender();
            username.value = '';
            seatNo.value = '';
        } catch (err) {
            console.error('Error submitting/updating data:', err);
        }
    }

    if (submitBtn) submitBtn.addEventListener('click', submitForm);

    // Load existing tickets on page load
    fetchAndRender();
});