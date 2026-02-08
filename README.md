# Catatan Keuangan - Financial Tracker

A comprehensive financial note-taking application with a mobile-first design that allows users to track income and expenses, categorize transactions, and analyze their financial data.

## Features

- **Mobile-First Design**: Fully responsive interface optimized for mobile devices
- **Offline Storage**: Uses localForage for reliable offline data persistence
- **Transaction Management**: Add, edit, and delete income/expense records
- **Categorization**: Organize transactions into different categories
- **Filtering System**: Filter transactions by date, category, and type
- **Financial Summary**: View total balance, income, and expenses
- **Data Import/Export**: Import and export financial data in JSON format
- **Search Functionality**: Quickly find specific transactions

## Technologies Used

- HTML5
- CSS3 (with Bootstrap 5)
- JavaScript (ES6+)
- [localForage](https://github.com/localForage/localForage) - Offline storage library
- [Bootstrap 5](https://getbootstrap.com/) - Frontend framework
- [Font Awesome](https://fontawesome.com/) - Icon library
- [Moment.js](https://momentjs.com/) - Date manipulation

## Setup Instructions

1. Clone or download this repository to your local machine
2. Open `index.html` in your preferred web browser
3. The application will work offline once loaded

## How to Use

### Adding a Transaction
1. Click the "Tambah" (Add) button
2. Fill in the transaction details:
   - Date
   - Description
   - Category
   - Type (Income/Expense)
   - Amount
3. Click "Simpan" (Save)

### Filtering Transactions
- Use the filter panel to filter transactions by date range, category, or type
- On mobile devices, use the "Filter" button to access filtering options

### Managing Data
- Export your financial data by clicking the "Ekspor" (Export) button
- Import data from a JSON file using the "Impor" (Import) button

## Project Structure

```
catatan-keuangan/
│
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom styles
├── js/
│   └── app.js          # Main JavaScript application
└── README.md           # This file
```

## Data Model

Each transaction object contains:
```javascript
{
  id: Number,           // Unique identifier
  date: Date,           // Transaction date
  description: String,  // Transaction description
  category: String,     // Transaction category
  type: String,         // "pemasukan" (income) or "pengeluaran" (expense)
  amount: Number        // Transaction amount
}
```

## Browser Compatibility

The application works on all modern browsers that support:
- IndexedDB (for localForage)
- ES6+ JavaScript features
- HTML5 localStorage/sessionStorage

## License

This project is open source and available under the MIT License.