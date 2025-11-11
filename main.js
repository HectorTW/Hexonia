import { APPLICATION_MANAGER } from "/src/main/Application.js"
import { createInvSlotClass } from "/src/game/item/inv-slot.js"

customElements.define('inv-slot', createInvSlotClass());
customElements.define('inv-slot-invisible', createInvSlotClass());
customElements.define('inv-slot-transparent', createInvSlotClass());

// import { INVENTORYS_MANAGER } from '/src/worker/manager-inventorys.js'
// import { RESOURCES_MANAGER } from '/src/main/manager-resources.js'
// import { COORD_FACTORY } from "/src/game/grid/coord-factory.js"
// import { SAVE_DB_MANAGER } from '/src/worker/manager-saveDB.js'
// import { ID_MANAGER } from '/src/main/manager-id.js';
// import { World } from "/src/worker/world.js"
// import { Hero } from "/src/worker/hero.js"
// import { ObjectContainer } from "/src/staf/objectContainer.js"
// import { Inventory } from "/src/game/item/Inventory.js"
// import { Chunk } from '/src/worker/chunk.js';

// INVENTORYS_MANAGER
// RESOURCES_MANAGER
// COORD_FACTORY
// SAVE_DB_MANAGER
// ID_MANAGER
// World
// Hero
// ObjectContainer
// Inventory
// Chunk

APPLICATION_MANAGER.initialize();