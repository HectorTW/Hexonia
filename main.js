import { APPLICATION_MANAGER } from "/src/main/Application.js"
import { createInvSlotClass } from "/src/game/item/inv-slot.js"

customElements.define('inv-slot', createInvSlotClass());
customElements.define('inv-slot-invisible', createInvSlotClass());
customElements.define('inv-slot-transparent', createInvSlotClass());


APPLICATION_MANAGER.initialize();


// async function clearIndexedDBSimple() {
//     const databases = await window.indexedDB.databases();
//     await Promise.all(
//         databases.map(db => 
//             new Promise((resolve, reject) => {
//                 const request = indexedDB.deleteDatabase(db.name);
//                 request.onsuccess = resolve;
//                 request.onerror = reject;
//             })
//         )
//     );
// }
// clearIndexedDBSimple()
//   .then(() => console.log('Очистка завершена'))
//   .catch(error => console.error('Произошла ошибка:', error));