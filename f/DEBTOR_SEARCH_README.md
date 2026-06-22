# Debtor Search and Upload System

This system provides comprehensive debtor management functionality including search, data upload, and detailed record management.

## Features

### 🔍 **Advanced Search**

- **Multi-field search**: Search by name, contract number, phone, or PINFL
- **Smart filters**: Filter by region, status, risk level, and debt ranges
- **Real-time results**: Instant search results with pagination
- **Export functionality**: Export search results to CSV format

### 📊 **Debtor Management**

- **Complete debtor profiles**: Personal info, contact details, financial data
- **Status tracking**: Active, inactive, resolved, and critical statuses
- **Risk assessment**: Low, medium, high, and critical risk levels
- **Product information**: Track products, brands, and IMEI numbers

### 💼 **Financial Tracking**

- **Total debt monitoring**: Track overall debt amounts
- **Overdue management**: Current and maximum overdue amounts
- **Payment history**: Complete payment records with status tracking
- **Financial analytics**: Debt ranges and payment patterns

### 📞 **Contact Management**

- **Contact history**: Track all interactions with debtors
- **Communication types**: Calls, SMS, emails, and visits
- **Outcome tracking**: Successful, failed, and partial outcomes
- **Operator notes**: Detailed notes for each contact

### 📝 **Data Upload & Edit**

- **Add new debtors**: Complete debtor registration form
- **Edit existing records**: Update debtor information
- **Data validation**: Comprehensive field validation
- **Bulk operations**: Delete multiple records

## Interface Overview

### Main Search Section

The search interface includes:

- **Search bar**: Universal search across all key fields
- **Filter panels**: Region, status, risk level filters
- **Results table**: Comprehensive debtor listing
- **Action buttons**: View, edit, delete operations

### Debtor Details Modal

Detailed view includes 4 tabs:

1. **Information**: Personal and contact details
2. **Financial**: Debt and payment information
3. **Contacts**: Communication history
4. **History**: Payment records and timeline

### Upload/Edit Modal

Form sections:

- **Personal Information**: Name, birth date, gender, documents
- **Contact Details**: Phone, email, address, region
- **Financial Data**: Debt amounts, overdue information
- **Status & Risk**: Current status and risk assessment
- **Additional Notes**: Custom notes and observations

## Data Structure

### Debtor Record Fields

#### Required Fields

- **Contract Number**: Unique identifier for the contract
- **Full Name**: Complete debtor name
- **Phone**: Primary contact number
- **PINFL**: Personal identification number
- **Region**: Geographic location

#### Personal Information

- **Birth Date**: Date of birth
- **Age**: Calculated age
- **Gender**: Male/Female
- **Passport Series**: Document number
- **Address**: Complete address
- **District**: Local district

#### Financial Data

- **Total Debt**: Complete debt amount
- **Current Overdue**: Current overdue amount
- **Maximum Overdue**: Highest overdue amount recorded
- **Overdue Days**: Number of days overdue
- **Last Payment Date**: Date of most recent payment

#### Product Information

- **Products**: Array of purchased products
- **Brand**: Product brand/manufacturer
- **IMEI**: Device identifier (for electronics)

#### Status & Risk

- **Status**: active | inactive | resolved | critical
- **Risk Level**: low | medium | high | critical

#### History Records

- **Contact History**: All communication records
- **Payment History**: All payment transactions
- **Notes**: Additional observations

## Search Functionality

### Basic Search

Enter any of the following in the search bar:

- Full name or partial name
- Contract number
- Phone number
- PINFL number

### Advanced Filters

- **Region**: Filter by specific regions
- **Status**: Filter by debtor status
- **Risk Level**: Filter by risk assessment
- **Debt Range**: Filter by debt amount ranges

### Export Options

- Export current search results
- CSV format with all key fields
- Date-stamped filename

## Usage Examples

### 1. Finding a Specific Debtor

```
Search: "Иванов" or "CON-2024-001" or "+998901234567"
```

### 2. Finding High-Risk Debtors

```
Filters: Risk Level = "Critical", Status = "Active"
```

### 3. Regional Analysis

```
Filters: Region = "Ташкент", Status = "Active"
```

### 4. Overdue Tracking

```
Search for debtors with overdue > 30 days
```

## Adding New Debtors

### Required Information

1. **Contract Number**: Unique identifier
2. **Full Name**: Complete legal name
3. **Phone**: Primary contact number
4. **PINFL**: Personal identification
5. **Region**: Geographic location

### Optional Information

- Email address
- Complete address
- Birth date and age
- Passport information
- Financial details
- Product information
- Risk assessment
- Additional notes

## Data Validation

### Automatic Validation

- **Phone numbers**: Format validation
- **Email addresses**: Valid email format
- **PINFL**: Correct length and format
- **Dates**: Valid date formats
- **Numbers**: Numeric fields validation

### Business Rules

- **Unique contract numbers**: Prevent duplicates
- **Required fields**: Enforce mandatory fields
- **Risk assessment**: Automatic risk calculation based on overdue amounts
- **Status updates**: Automatic status changes based on payment history

## Integration

### With Call Center System

```tsx
import { BatchUploadIntegration } from "./components/BatchUploadIntegration";

// Full integration with calls, upload, and debtor search
<BatchUploadIntegration />;
```

### Standalone Debtor Search

```tsx
import { DebtorSearchUploadView } from "./components/DebtorSearchUploadView";

// Just debtor search functionality
<DebtorSearchUploadView />;
```

## Best Practices

### Data Management

1. **Regular Updates**: Keep debtor information current
2. **Contact Tracking**: Record all communication attempts
3. **Payment Updates**: Update payment status immediately
4. **Risk Assessment**: Review risk levels regularly

### Search Optimization

1. **Use Filters**: Combine search with filters for better results
2. **Export Data**: Regular exports for backup and analysis
3. **Bulk Operations**: Use batch operations for efficiency
4. **Status Monitoring**: Track status changes over time

### Security Considerations

1. **Data Privacy**: Protect personal information
2. **Access Control**: Limit access to authorized personnel
3. **Audit Trail**: Track all data modifications
4. **Backup**: Regular data backups

## API Integration

### Expected API Endpoints

```typescript
// Search debtors
GET /api/debtors/search?query=...&filters=...

// Get debtor details
GET /api/debtors/:id

// Create new debtor
POST /api/debtors

// Update debtor
PUT /api/debtors/:id

// Delete debtor
DELETE /api/debtors/:id

// Add contact record
POST /api/debtors/:id/contacts

// Add payment record
POST /api/debtors/:id/payments
```

### Data Format

```json
{
  "id": "string",
  "contractNumber": "string",
  "fullName": "string",
  "phone": "string",
  "email": "string",
  "address": "string",
  "region": "string",
  "district": "string",
  "pinfl": "string",
  "passportSeries": "string",
  "birthDate": "date",
  "age": "number",
  "gender": "string",
  "totalDebt": "number",
  "currentOverdue": "number",
  "maxOverdue": "number",
  "overdueDays": "number",
  "lastPayment": "date",
  "lastContact": "date",
  "status": "active|inactive|resolved|critical",
  "riskLevel": "low|medium|high|critical",
  "products": ["string"],
  "brand": "string",
  "imei": "string",
  "notes": "string",
  "contactHistory": [ContactRecord],
  "paymentHistory": [PaymentRecord],
  "createdAt": "date",
  "updatedAt": "date"
}
```

## Support and Troubleshooting

### Common Issues

1. **Search not returning results**: Check filters and spelling
2. **Upload validation errors**: Verify required fields
3. **Performance issues**: Use filters to limit results
4. **Export problems**: Check browser download settings

### Performance Tips

1. **Use specific searches**: Avoid broad searches
2. **Apply filters**: Reduce result sets
3. **Paginate results**: Handle large datasets
4. **Cache frequently accessed data**: Store common queries

### Error Handling

- Invalid phone number formats
- Missing required fields
- Duplicate contract numbers
- Invalid date formats
- Network connectivity issues

This system provides a comprehensive solution for debtor management with advanced search capabilities, detailed record keeping, and intuitive data upload functionality.
