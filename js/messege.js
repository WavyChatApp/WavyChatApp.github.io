const CHUNK_SIZE = 800 * 1024;

async function sendMessage(text, user, type, group, fileObj = null) {
    let fileMetadata = null;
    if (fileObj) {
        const fileId = "file_" + Date.now();
        const total = Math.ceil(fileObj.content.length / CHUNK_SIZE);
        for (let i = 0; i < total; i++) {
            const part = fileObj.content.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
            await db.ref(`file_chunks/${fileId}/chunk_${i}`).set(part);
        }
        fileMetadata = { fileId, name: fileObj.name, type: fileObj.type, totalChunks: total };
    }

    const data = { text, user, timestamp: Date.now(), file: fileMetadata };
    let path = (type == 1) ? `users/${group}/messages/${user}` :
        (type == 2) ? `groups/${group}/messages` :
        `groups/private/${group}/messages`;

    await db.ref(path).push(data);
}

async function deleteMessage(type, group, id, sender) {
    if (!confirm("Delete this message?")) return;
    let path = (type == 1) ? `users/${group}/messages/${sender}` :
        (type == 2) ? `groups/${group}/messages` :
        `groups/private/${group}/messages`;

    await db.ref(`${path}/${id}`).remove();
}

function subscribeToMessages(type, name, callback, user) {
    let path = (type == 1) ? `users/${name}/messages/${user}` :
        (type == 2) ? `groups/${name}/messages` :
        `groups/private/${name}/messages`;

    const ref = db.ref(path);
    ref.off();
    ref.on('child_added', (snap) => {
        callback(snap.val(), snap.key);
    });
    ref.on('child_removed', (snap) => {
        const el = document.querySelector(`[data-id="${snap.key}"]`);
        if (el) el.remove();
    });
}