const firebaseConfig = {
    apiKey: "AIzaSyBUic5sc2Q7rhxV1TcqE_bOdimoxTBSTOY",
    authDomain: "wavychatapp-c48d6.firebaseapp.com",
    databaseURL: "https://wavychatapp-c48d6-default-rtdb.firebaseio.com",
    projectId: "wavychatapp-c48d6",
    storageBucket: "wavychatapp-c48d6.firebasestorage.app",
    messagingSenderId: "406349299656",
    appId: "1:406349299656:web:13db4512f1bf9c915f8afd",
    measurementId: "G-G2BP4Y1G0N"
};

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();
console.log("Firebase Realtime Database (RTDB) инициализирована.");

function cleanPath(path) {
    if (!path || path === '/') return '';
    return path.replace(/^\/|\/$/g, '');
}

function getFullPath(basePath, keyName) {
    const cleanBase = cleanPath(basePath);
    const cleanKey = cleanPath(keyName);

    if (cleanBase === '') {
        return cleanKey;
    } else if (cleanKey === '') {
        return cleanBase;
    } else {
        return `${cleanBase}/${cleanKey}`;
    }
}
async function createNewKey(basePath, keyName, value) {
    const fullPath = getFullPath(basePath, keyName);
    if (!fullPath) throw new Error("Необходимо указать имя ключа.");

    try {
        await db.ref(fullPath).set(value);
        console.log(`[CREATE KEY] Успех. Ключ "${keyName}" создан/перезаписан.`);
    } catch (error) {
        console.error(`[CREATE KEY] Ошибка создания ключа: `, error);
        throw error;
    }
}

async function editKeyValue(fullPath, updates) {
    const cleanP = cleanPath(fullPath);
    if (!cleanP) throw new Error("Необходимо указать полный путь к ключу для редактирования.");

    if (typeof updates !== 'object' || updates === null || Array.isArray(updates)) {
        throw new Error("Для операции EDIT/UPDATE значение должно быть JSON-объектом (для обновления полей).");
    }

    try {
        await db.ref(cleanP).update(updates);
        console.log(`[EDIT VALUE] Успех. Поля ключа "${cleanP}" обновлены.`);
    } catch (error) {
        console.error(`[EDIT VALUE] Ошибка редактирования ключа: `, error);
        throw error;
    }
}
async function listSubKeys(path) {
    const cleanP = cleanPath(path);

    try {
        const snapshot = await db.ref(cleanP).once('value');
        if (!snapshot.exists()) return [];

        const subKeys = [];
        const basePath = cleanP;

        snapshot.forEach(childSnapshot => {
            subKeys.push({
                key: childSnapshot.key,
                fullPath: getFullPath(basePath, childSnapshot.key),
                isContainer: typeof childSnapshot.val() === 'object' && childSnapshot.val() !== null
            });
        });

        console.log(`[LIST KEYS] Успех. Найдено ${subKeys.length} подключей.`);
        return subKeys;

    } catch (error) {
        console.error(`[LIST KEYS] Ошибка при чтении списка подключей: `, error);
        throw error;
    }
}
async function getKeyData(fullPath) {
    const cleanP = cleanPath(fullPath);
    if (!cleanP) throw new Error("Необходимо указать полный путь для чтения.");

    try {
        const snapshot = await db.ref(cleanP).once('value');
        if (snapshot.exists()) {
            const data = snapshot.val();
            console.log(`[GET DATA] Успех. Данные ключа "${cleanP}" получены.`);
            return {
                key: cleanP.split('/').pop(),
                path: cleanP,
                value: data
            };
        }
        return null;
    } catch (error) {
        console.error(`[GET DATA] Ошибка чтения данных ключа: `, error);
        throw error;
    }
}

async function deleteKey(fullPath) {
    const cleanP = cleanPath(fullPath);
    if (!cleanP) throw new Error("Необходимо указать полный путь к ключу для удаления.");

    try {
        await db.ref(cleanP).remove();
        console.log(`[DELETE KEY] Успех. Ключ "${cleanP}" удален.`);
    } catch (error) {
        console.error(`[DELETE KEY] Ошибка удаления ключа: `, error);
        throw error;
    }
}

window.dbManager = {
    create: createNewKey,
    editValue: editKeyValue,
    list: listSubKeys,
    get: getKeyData,
    delete: deleteKey
};