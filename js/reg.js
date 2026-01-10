function setCookie(name, value) {
    const date = new Date();
    date.setTime(date.getTime() + (365 * 24 * 60 * 60 * 1000));
    const expires = "; expires=" + date.toUTCString();
    document.cookie = name + "=" + encodeURIComponent(value || "") + expires + "; path=/";
}

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

async function hashMessage(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
async function registerUser(user, email, password) {
    try {
        const hashedPassword = await hashMessage(password);
        await window.dbManager.create("users/" + user, "name", user);
        await window.dbManager.create("users/" + user, "email", email);
        await window.dbManager.create("users/" + user, "password", hashedPassword);
        setCookie("username", user);
        return { success: true, user: user };
    } catch (e) { return { success: false }; }
}

async function loginUser(user, password) {
    try {
        const res = await window.dbManager.get("users/" + user + "/password");
        const enteredHash = await hashMessage(password);
        if (res && res.value === enteredHash) {
            setCookie("username", user);
            return { success: true, user: user };
        }
    } catch (e) { console.error(e); }
    return { success: false };
}

function logoutUser() {
    setCookie("username", "");
    location.reload();
}