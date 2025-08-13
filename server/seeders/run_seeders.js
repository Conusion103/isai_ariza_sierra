import { uploadUsers } from "./load_users.js";
import { uploadPlatforms } from "./load_platforms.js";
import { uploadBills } from "./load_bills.js";
import { uploadTransactions } from "./load_transactions.js";


console.log('🌱 Starting seeders...');

uploadUsers()
  .then(() => {
    console.log('✅ Users seeders executed successfully');
    return uploadPlatforms();
  })
  .then(() => {
    console.log('✅ Platforms seeders executed successfully');
    return uploadTransactions();
    
  })
  .then(() => {
    console.log('✅ Transactions seeders executed successfully');
    return uploadBills();
  })
  .then(() => {
    console.log('✅ Bills seeders executed successfully');

  })
  .catch((error) => {
    console.error('❌ Error running seeders:', error.message);
  })
  .finally(() => {
    // Exit the process once all seeders have run or an error occurred
    process.exit();
  });