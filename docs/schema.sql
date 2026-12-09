-- BHOO-MITRA Relational Database Schema (SQLite & MySQL Ready)
-- Prototype currently stores equivalent JSON structures in browser localStorage.
-- Use this schema when migrating to SQLite or MySQL with the Python Flask backend.

CREATE TABLE IF NOT EXISTS farmers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(180) NOT NULL,
  state VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  taluk VARCHAR(100) NOT NULL,
  village VARCHAR(120) NOT NULL,
  preferred_language VARCHAR(16) NOT NULL DEFAULT 'en',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS testing_centres (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  address VARCHAR(300) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(12) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(180) NOT NULL,
  hours VARCHAR(120) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  is_demo_location BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  farmer_name VARCHAR(150) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(180) NOT NULL,
  state VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  taluk VARCHAR(100) NOT NULL,
  village VARCHAR(120) NOT NULL,
  survey_number VARCHAR(80),
  land_area VARCHAR(80) NOT NULL,
  soil_sample_type VARCHAR(80) NOT NULL,
  preferred_date VARCHAR(32) NOT NULL,
  preferred_time VARCHAR(32) NOT NULL,
  preferred_centre_id VARCHAR(64),
  preferred_centre_name VARCHAR(200),
  land_lat DECIMAL(10, 7),
  land_lng DECIMAL(10, 7),
  additional_info TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  admin_remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id),
  FOREIGN KEY (preferred_centre_id) REFERENCES testing_centres(id)
);

CREATE TABLE IF NOT EXISTS soil_reports (
  report_id VARCHAR(64) PRIMARY KEY,
  appointment_id VARCHAR(64) NOT NULL,
  farmer_id VARCHAR(64) NOT NULL,
  farmer_name VARCHAR(150) NOT NULL,
  sample_id VARCHAR(64) NOT NULL,
  soil_type VARCHAR(80) NOT NULL,
  testing_date VARCHAR(32) NOT NULL,
  ph_value DECIMAL(4, 2) NOT NULL,
  electrical_conductivity DECIMAL(6, 2) NOT NULL,
  organic_carbon DECIMAL(5, 2) NOT NULL,
  nitrogen DECIMAL(7, 2) NOT NULL,
  phosphorus DECIMAL(7, 2) NOT NULL,
  potassium DECIMAL(7, 2) NOT NULL,
  lab_remarks TEXT,
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  pdf_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  FOREIGN KEY (farmer_id) REFERENCES farmers(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  appointment_id VARCHAR(64),
  event_type VARCHAR(40) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id)
);
