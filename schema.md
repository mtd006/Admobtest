# QC Management System - Firestore Database Schema

This document outlines the data structure for the QC Management System using Google Firestore.

## Collections

### `users`

This collection stores information about individual users and their application-level settings. The document ID is the Firebase Authentication `uid`.

-   **Fields:**
    -   `email`: (String) The user's email address.
    -   `organizationName`: (String) The name of the user's organization.
    -   `subscriptionStatus`: (String) The current status of their subscription. Can be "trial", "active", or "expired".
    -   `trialEnds`: (Timestamp) The date and time when the trial period ends.
    -   `isAdmin`: (Boolean) Flag to determine if the user has administrative privileges.
    -   `settings`: (Map) An object containing user-specific settings.
        -   `defaultStandard`: (String) e.g., "ISO 9001:2015"
        -   `notifications`: (String) e.g., "Email Only"
        -   `backupFrequency`: (String) e.g., "Weekly"
        -   `reportLanguage`: (String) e.g., "English"

### `qc-items`

Stores all the quality control items created by users.

-   **Fields:**
    -   `userId`: (String) The `uid` of the user who created the item. Used for ownership and data security rules.
    -   `itemName`: (String) The name of the QC item.
    -   `category`: (String) The category of the item (e.g., "Material Testing").
    -   `priority`: (String) The priority level (e.g., "High").
    -   `assignedTo`: (String) The name of the person or team the item is assigned to.
    -   `dueDate`: (String) The due date for the item in "YYYY-MM-DD" format.
    -   `status`: (String) The current status (e.g., "Pending", "Completed").
    -   `description`: (String) A detailed description of the QC item.
    -   `createdAt`: (Timestamp) The date and time the item was created.

### `inspections`

Stores all inspection records.

-   **Fields:**
    -   `userId`: (String) The `uid` of the user who created the record.
    -   `batchId`: (String) The product or batch ID for the inspection.
    -   `inspectionType`: (String) The type of inspection (e.g., "Incoming Material").
    -   `inspector`: (String) The name of the inspector.
    -   `inspectionDate`: (String) The date of the inspection in "YYYY-MM-DD" format.
    -   `result`: (String) The result of the inspection (e.g., "Pass", "Fail").
    -   `createdAt`: (Timestamp) The date and time the record was created.

### `suppliers`

Stores information about all suppliers.

-   **Fields:**
    -   `userId`: (String) The `uid` of the user who created the record.
    -   `name`: (String) The name of the supplier.
    -   `contact`: (String) The name of the contact person.
    -   `email`: (String) The supplier's email address.
    -   `phone`: (String) The supplier's phone number.
    -   `rating`: (String) The quality rating of the supplier (e.g., "Excellent (A+)").
    -   `certification`: (String) The certification status of the supplier (e.g., "ISO 9001 Certified").
    -   `createdAt`: (Timestamp) The date and time the record was created.

### `products`

Stores information about all products being tracked.

-   **Fields:**
    -   `userId`: (String) The `uid` of the user who created the record.
    -   `name`: (String) The name of the product.
    -   `code`: (String) The product's SKU or code.
    -   `category`: (String) The product's category.
    -   `standard`: (String) The quality standard the product adheres to.
    -   `frequency`: (String) The testing frequency for the product.
    -   `status`: (String) The current status of the product (e.g., "Active").
    -   `createdAt`: (Timestamp) The date and time the record was created.

## Firestore Security Rules (Example)

Below is a basic example of Firestore security rules to ensure users can only access their own data.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, update: if request.auth.uid == userId;
      allow create: if request.auth.uid != null;
    }

    // Users can only CRUD documents they own in other collections
    match /{collection}/{docId} {
      allow read, write, delete: if request.auth.uid == resource.data.userId;
      allow create: if request.auth.uid == request.resource.data.userId;
    }
  }
}
```