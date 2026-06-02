-- phpMyAdmin SQL Dump
-- version 5.1.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 02, 2026 at 11:51 PM
-- Server version: 10.4.22-MariaDB
-- PHP Version: 8.1.0

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `hrms`
--

-- --------------------------------------------------------

--
-- Table structure for table `department`
--

CREATE TABLE `department` (
  `DepartmentID` int(11) NOT NULL,
  `DepartName` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `department`
--

INSERT INTO `department` (`DepartmentID`, `DepartName`) VALUES
(7, 'Customer Service'),
(4, 'Finance'),
(1, 'Human Resources'),
(2, 'IT Department'),
(6, 'Marketing'),
(5, 'Operations'),
(3, 'Sales');

-- --------------------------------------------------------

--
-- Table structure for table `employee`
--

CREATE TABLE `employee` (
  `EmployeeID` int(11) NOT NULL,
  `EmpFirstName` varchar(50) NOT NULL,
  `EmpLastName` varchar(50) NOT NULL,
  `EmpGender` enum('Male','Female','Other') NOT NULL,
  `EmpDateOfBirth` date NOT NULL,
  `EmpEmail` varchar(100) NOT NULL,
  `EmpTelephone` varchar(20) NOT NULL,
  `EmpAddress` text DEFAULT NULL,
  `EmpHireDate` date NOT NULL,
  `EmpStatus` enum('on leave','left','blacklisted','deceased','on mission') DEFAULT 'on leave',
  `DepartmentID` int(11) DEFAULT NULL,
  `PositionID` int(11) DEFAULT NULL,
  `UserID` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `employee`
--

INSERT INTO `employee` (`EmployeeID`, `EmpFirstName`, `EmpLastName`, `EmpGender`, `EmpDateOfBirth`, `EmpEmail`, `EmpTelephone`, `EmpAddress`, `EmpHireDate`, `EmpStatus`, `DepartmentID`, `PositionID`, `UserID`) VALUES
(1, 'Rugamba', 'Thierry', 'Male', '2026-06-10', 'rugambathierry39@gmail.com', '0795040782', 'KN 200 ST', '2026-06-23', 'on mission', 2, 2, NULL),
(2, 'Torero', 'Joseph', 'Male', '2026-06-03', 'torerojoseph39@gmail.com', '+250795040785', 'KN 400 ST', '2026-06-18', 'on leave', 6, 6, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `position`
--

CREATE TABLE `position` (
  `PositionID` int(11) NOT NULL,
  `PosName` varchar(100) NOT NULL,
  `RequiredQualification` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `position`
--

INSERT INTO `position` (`PositionID`, `PosName`, `RequiredQualification`) VALUES
(1, 'Software Developer', 'Bachelor\'s in Computer Science + 2 years experience'),
(2, 'HR Manager', 'MBA in Human Resources'),
(3, 'Sales Executive', 'Bachelor\'s in Marketing'),
(4, 'Accountant', 'CPA certification'),
(5, 'System Administrator', 'Bachelor\'s in IT + certifications'),
(6, 'Project Manager', 'PMP Certification + 5 years experience'),
(7, 'UI/UX Designer', 'Portfolio + Design degree'),
(8, 'Sales Executive', 'Bachelor\'s in Marketing');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `UserID` int(11) NOT NULL,
  `UserName` varchar(50) NOT NULL,
  `Password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`UserID`, `UserName`, `Password`) VALUES
(1, 'admin', 'admin123'),
(2, 'trug', '$2b$10$CXLtlqj/ngQCx9N67sl9jOsRTZuHcV0XkLudZ1nCbTj9kdPgjB/oy');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `department`
--
ALTER TABLE `department`
  ADD PRIMARY KEY (`DepartmentID`),
  ADD UNIQUE KEY `DepartName` (`DepartName`);

--
-- Indexes for table `employee`
--
ALTER TABLE `employee`
  ADD PRIMARY KEY (`EmployeeID`),
  ADD UNIQUE KEY `EmpEmail` (`EmpEmail`),
  ADD KEY `UserID` (`UserID`),
  ADD KEY `employee_ibfk_1` (`DepartmentID`),
  ADD KEY `employee_ibfk_2` (`PositionID`);

--
-- Indexes for table `position`
--
ALTER TABLE `position`
  ADD PRIMARY KEY (`PositionID`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`UserID`),
  ADD UNIQUE KEY `UserName` (`UserName`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `department`
--
ALTER TABLE `department`
  MODIFY `DepartmentID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `employee`
--
ALTER TABLE `employee`
  MODIFY `EmployeeID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `position`
--
ALTER TABLE `position`
  MODIFY `PositionID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `UserID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `employee`
--
ALTER TABLE `employee`
  ADD CONSTRAINT `employee_ibfk_1` FOREIGN KEY (`DepartmentID`) REFERENCES `department` (`DepartmentID`) ON DELETE SET NULL,
  ADD CONSTRAINT `employee_ibfk_2` FOREIGN KEY (`PositionID`) REFERENCES `position` (`PositionID`) ON DELETE SET NULL,
  ADD CONSTRAINT `employee_ibfk_3` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
