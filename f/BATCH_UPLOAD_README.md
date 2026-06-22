# Batch Contract Upload Feature

This feature allows you to upload contract data in bulk using CSV or JSON files.

## Features

- **File Upload**: Support for CSV and JSON file formats
- **Data Validation**: Comprehensive validation for all fields
- **Preview & Review**: Preview uploaded data before processing
- **Batch Processing**: Process multiple records at once
- **Error Handling**: Detailed error messages for invalid data
- **Progress Tracking**: Real-time upload and processing progress
- **Template Download**: Download pre-formatted templates in English and Russian

## Supported Fields

### Required Fields

- **Contract Number** (Номер договора)
- **Date** (Дата)
- **Counterparty** (Контрагент)
- **Phone** (Телефон)
- **Total Amount** (Общая сумма)

### Optional Fields

- **Agreement Type** (Вид соглашения)
- **Code** (Код)
- **Gender** (Пол)
- **Birth Date** (Дата рождения)
- **Age** (Возраст)
- **Generation** (Поколение)
- **PINFL** (ПИНФЛ)
- **Series and Number** (Серия и номер)
- **Products** (Товары)
- **Brand** (Марка бренд)
- **Type** (Вид)
- **Vintage Nomenclature** (Номенклатуры для Винтажа)
- **General Nomenclature** (Вид Номенклатуры Общий)
- **IMEI**
- **Markings** (Маркировки)
- **Region** (Регион)
- **District** (Район)
- **Address** (Адрес)
- **Paid** (Оплачено)
- **Balance** (Остаток)
- **Current Overdue** (Текущая просрочка)
- **Current Overdue Days** (Текущая просрочка дни)
- **Max Overdue Amount** (Максимальная сумма просрочки)
- **Max Overdue Period** (Максимальный срок просрочки)

## How to Use

### 1. Download Template

- Click "Download Template (EN)" for English headers
- Click "Download Template (RU)" for Russian headers

### 2. Prepare Your Data

- Fill in the template with your contract data
- Ensure all required fields are populated
- Use proper date formats (YYYY-MM-DD)
- Use numeric values for amounts and ages

### 3. Upload File

- Go to the "Upload" tab
- Click "Choose file to upload"
- Select your CSV or JSON file
- Wait for processing to complete

### 4. Review Data

- Switch to the "Preview" tab
- Review uploaded records
- Check for validation errors
- Use search and filters to find specific records

### 5. Process Records

- Select records to process (use checkboxes)
- Click "Process Selected" to save valid records
- Invalid records will show error messages

### 6. View Processed Records

- Go to the "Processed" tab
- View all successfully processed records

## Data Validation Rules

- **Contract Number**: Must not be empty
- **Date**: Must be a valid date format
- **Counterparty**: Must not be empty
- **Phone**: Must be a valid phone number format
- **Total Amount**: Must be a valid number
- **Age**: Must be between 0 and 120
- **Birth Date**: Must be a valid date format
- **Paid Amount**: Must be a valid number

## File Format Examples

### CSV Format

```csv
contractNumber,date,agreementType,counterparty,phone,totalAmount
CON-2024-001,2024-01-15,Purchase Agreement,John Doe,+1234567890,999.99
```

### JSON Format

```json
[
  {
    "contractNumber": "CON-2024-001",
    "date": "2024-01-15",
    "agreementType": "Purchase Agreement",
    "counterparty": "John Doe",
    "phone": "+1234567890",
    "totalAmount": 999.99
  }
]
```

## Error Handling

The system provides detailed error messages for:

- Missing required fields
- Invalid data formats
- Duplicate records
- Data type mismatches

## Tips for Success

1. **Use Templates**: Always start with the provided templates
2. **Check Data Types**: Ensure numbers are formatted correctly
3. **Validate Phone Numbers**: Use international format (+country code)
4. **Use ISO Date Format**: YYYY-MM-DD format is recommended
5. **Review Before Processing**: Always review data in preview mode
6. **Process in Batches**: For large files, process in smaller batches

## Integration

To integrate this component into your application:

```tsx
import BatchUploadView from "./components/BatchUploadView";

function App() {
  return (
    <div>
      <BatchUploadView />
    </div>
  );
}
```

Or use the integrated version:

```tsx
import BatchUploadIntegration from "./components/BatchUploadIntegration";

function App() {
  return (
    <div>
      <BatchUploadIntegration />
    </div>
  );
}
```

## Support

If you encounter any issues:

1. Check the validation errors in the preview tab
2. Ensure your file format matches the template
3. Verify all required fields are populated
4. Check the console for detailed error messages
