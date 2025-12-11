require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../src/models/MenuItem');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const latte = {
    name: 'Latte',
    category: 'Drinks',
    description: 'Smooth espresso with steamed milk',
    basePrice: 4.50,
    tags: ['coffee','milk','hot'],
    popular: true,
    orderCountLast60d: 420,
    modifiers: [
      { id:'size', name:'Size', type:'single', required:true, options:[
        { id:'sm', label:'Small',  priceDelta:0   },
        { id:'md', label:'Medium', priceDelta:0.5 },
        { id:'lg', label:'Large',  priceDelta:1.0 }
      ]},
      { id:'milk', name:'Milk', type:'single', required:false, options:[
        { id:'whole',  label:'Whole',  priceDelta:0    },
        { id:'oat',    label:'Oat',    priceDelta:0.75 },
        { id:'almond', label:'Almond', priceDelta:0.75 }
      ]},
      { id:'extras', name:'Extras', type:'multi', required:false, maxSelect:3, options:[
        { id:'shot',  label:'Extra shot',     priceDelta:1.25 },
        { id:'syrup', label:'Flavored syrup', priceDelta:0.75 }
      ]}
    ]
  };

  await MenuItem.updateOne({ name:'Latte' }, latte, { upsert:true });
  console.log('Latte upserted ✔');
  await mongoose.disconnect();
  console.log('Done.');
}
run().catch(e => { console.error(e); process.exit(1); });
