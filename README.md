\# Healio – Healthcare Management Backend



\*\*Healio\*\* is a healthcare management backend designed to support secure patient information management, hospital workflows, and interoperability through the FHIR standard.



The project uses Node.js and Express.js for REST API development, MongoDB for application data, and HAPI FHIR with PostgreSQL for healthcare data interoperability.



> \*\*Project Status:\*\* Backend under development. Frontend is not yet included.



\## Key Features



\- \*\*Patient Authentication:\*\* Secure authentication using JWT and password hashing with bcrypt.

\- \*\*Patient Management:\*\* Patient profiles and patient-related information management.

\- \*\*Medical Records:\*\* APIs for managing healthcare records and integrating with FHIR resources.

\- \*\*Hospital Management:\*\* Hospital-related management functionality.

\- \*\*Patient–Hospital Association:\*\* Management of relationships between patients and hospitals.

\- \*\*Patient Consent Management:\*\* Consent request, approval, rejection, and revocation workflows.

\- \*\*FHIR Integration:\*\* Integration with HAPI FHIR for healthcare data interoperability.



\## Technology Stack



| Technology | Purpose |

|---|---|

| Node.js | Backend runtime |

| Express.js | REST API framework |

| MongoDB | Application database |

| Mongoose | MongoDB object modeling |

| JWT | Authentication |

| bcryptjs | Password hashing |

| HAPI FHIR | FHIR server |

| PostgreSQL | FHIR server database |

| Docker | Containerization |

| Multer | File upload handling |

| Axios | HTTP requests |



\## Architecture



Healio uses a backend architecture consisting of:



1\. \*\*Client Layer:\*\* Sends requests to backend REST APIs.

2\. \*\*Express Backend:\*\* Handles authentication, business logic, and API requests.

3\. \*\*MongoDB:\*\* Stores application data.

4\. \*\*HAPI FHIR Server:\*\* Supports healthcare interoperability using FHIR R4.

5\. \*\*PostgreSQL:\*\* Stores HAPI FHIR server data.



\### FHIR Resources



The integration includes the following FHIR R4 resources:



\- Patient

\- DocumentReference

\- Condition

\- Observation

\- MedicationRequest

\- DiagnosticReport



\## Project Structure



```text

Healio/

│

├── backend/

│   └── node-backend/

│       ├── src/

│       │   ├── config/

│       │   ├── controllers/

│       │   ├── middleware/

│       │   ├── models/

│       │   ├── routes/

│       │   ├── services/

│       │   ├── app.js

│       │   └── server.js

│       ├── package.json

│       └── .env.example

│

└── fhir-server/

&#x20;   └── compose.yaml

```



\## Getting Started



\### Prerequisites



\- Node.js

\- npm

\- Docker Desktop

\- MongoDB database



\### 1. Clone the Repository



```bash

git clone https://github.com/PRAGYA26SINGH/Healio.git

cd Healio

```



\### 2. Configure the FHIR Server



Navigate to the FHIR server directory:



```bash

cd fhir-server

```



Create a `.env` file containing:



```env

FHIR\_DB\_PASSWORD=your\_secure\_password

```



Start the FHIR server and PostgreSQL:



```bash

docker compose up -d

```



HAPI FHIR will be available at:



`http://localhost:8080/fhir`



\### 3. Configure the Backend



Open another terminal and navigate to:



```bash

cd backend/node-backend

```



Create a `.env` file with:



```env

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_jwt\_secret

FHIR\_BASE\_URL=http://localhost:8080/fhir

```



Install dependencies:



```bash

npm install

```



\### 4. Start the Backend



For development:



```bash

npm run dev

```



For normal execution:



```bash

npm start

```



The backend runs on:



`http://localhost:5000`



\## API Modules



The backend contains API modules for:



\- Authentication

\- Patient management

\- Medical profiles and records

\- Hospital management

\- Patient–hospital associations

\- Patient consent

\- FHIR integration

\- Medication and observations



\## Future Scope



\- Develop a responsive frontend for patients and hospitals.

\- Expand hospital workflows and healthcare data interoperability.

\- Strengthen consent-based authorization across medical record access.

\- Add comprehensive API testing and documentation.

\- Improve production deployment and monitoring.



\## Author



\*\*Pragya Singh\*\*



GitHub: \[PRAGYA26SINGH](https://github.com/PRAGYA26SINGH)



\---



\*Healio is an independently developed healthcare backend project focused on patient data management and healthcare interoperability.\*

