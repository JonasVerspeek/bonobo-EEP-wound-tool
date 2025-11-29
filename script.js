document.getElementById('submitWound').addEventListener('click', async () => {
    const zoo = document.getElementById('zooName').value;
    const animal = document.getElementById('animalName').value;
    const date = document.getElementById('date').value;
    const severity = document.getElementById('severity').value;
    const comments = document.getElementById('comments').value;

    if (!zoo || !animal || !date || !severity) {
        alert('Please fill all required fields');
        return;
    }

    const photoFiles = document.getElementById('woundPhotos').files;
    let photos = [];
    for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const renamedFileName = `${animal}_${date}_${severity}_${i+1}.jpg`;
        const base64 = await toBase64(file);
        photos.push({ name: renamedFileName, data: base64 });
    }

    const woundData = { animal, date, severity, comments, photos };
    const key = `wounds_${zoo}`;
    const existingData = JSON.parse(localStorage.getItem(key)) || [];
    existingData.push(woundData);
    localStorage.setItem(key, JSON.stringify(existingData));

    alert('Wound saved locally with photos!');
    showHistory(zoo);
});

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function showHistory(zoo) {
    const key = `wounds_${zoo}`;
    const data = JSON.parse(localStorage.getItem(key)) || [];
    const container = document.getElementById('history');
    container.innerHTML = '';
    data.forEach(w => {
        const item = document.createElement('div');
        item.innerHTML = `<p><strong>${w.animal}</strong> (${w.date}) - Severity: ${w.severity}</p>` +
                         `<p>${w.comments}</p>`;
        if (w.photos && w.photos.length > 0) {
            w.photos.forEach(photo => {
                const img = document.createElement('img');
                img.src = photo.data;
                img.alt = photo.name;
                item.appendChild(img);
                const caption = document.createElement('p');
                caption.textContent = photo.name;
                item.appendChild(caption);
            });
        }
        container.appendChild(item);
    });
}

document.getElementById('zooName').addEventListener('change', (e) => {
    showHistory(e.target.value);
});

document.getElementById('exportCSV').addEventListener('click', () => {
    const zoo = document.getElementById('zooName').value;
    if (!zoo) { alert('Select a zoo first'); return; }
    const key = `wounds_${zoo}`;
    const data = JSON.parse(localStorage.getItem(key)) || [];
    if (data.length === 0) { alert('No data to export'); return; }

    let csv = 'Animal,Date,Severity,Comments,PhotoNames
';
    data.forEach(w => {
        const photoNames = w.photos.map(p => p.name).join('|');
        csv += `${w.animal},${w.date},${w.severity},"${w.comments}","${photoNames}"
`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${zoo}_wounds.csv`;
    a.click();
});