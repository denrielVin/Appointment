-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 04, 2025 at 10:43 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `appointment_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_logs`
--

CREATE TABLE `admin_logs` (
  `id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `action` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `id` int(11) NOT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `title` varchar(255) NOT NULL,
  `status` enum('available','booked','notavailable','holiday') DEFAULT 'available',
  `slots` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `appointments`
--

INSERT INTO `appointments` (`id`, `date`, `time`, `title`, `status`, `slots`) VALUES
(67, '2025-04-03', '00:00:00', 'Not Available', 'notavailable', 0),
(68, '2025-04-04', '00:00:00', 'Holiday', 'holiday', 0),
(69, '2025-04-09', '00:00:00', 'Not Available', 'notavailable', 0),
(70, '2025-04-10', '00:00:00', 'Holiday', 'holiday', 0),
(71, '2025-04-18', '00:00:00', 'Not Available', 'notavailable', 0),
(72, '2025-04-08', '00:00:00', 'Not Available', 'notavailable', 0),
(73, '2025-04-16', '00:00:00', 'Holiday', 'holiday', 0),
(74, '2025-04-17', '00:00:00', 'Not Available', 'notavailable', 0),
(75, '2025-04-15', '00:00:00', 'Not Available', 'notavailable', 0),
(76, '2025-04-22', '00:00:00', 'Holiday', 'holiday', 0),
(77, '2025-04-23', '00:00:00', 'Not Available', 'notavailable', 0),
(78, '2025-04-24', '00:00:00', 'Not Available', 'notavailable', 0),
(79, '2025-05-07', '00:00:00', 'Not Available', 'notavailable', 0),
(80, '2025-05-15', '00:00:00', 'Holiday', 'holiday', 0),
(82, '2025-05-27', '00:00:00', 'Holiday', 'holiday', 0),
(85, '2025-05-06', '00:00:00', 'Holiday', 'holiday', 0),
(87, '2025-05-29', '00:00:00', 'Holiday', 'holiday', 0),
(88, '2025-05-29', '00:00:00', 'Not Available', 'notavailable', 0),
(89, '2025-05-29', '00:00:00', 'Not Available', 'notavailable', 0),
(95, '2025-05-28', '00:00:00', 'Not Available', 'notavailable', 0),
(96, '2025-05-29', '00:00:00', 'Holiday', 'holiday', 0),
(97, '2025-05-22', '00:00:00', 'Not Available', 'notavailable', 0),
(98, '2025-05-23', '00:00:00', 'Holiday', 'holiday', 0),
(99, '2025-05-24', '00:00:00', 'Not Available', 'notavailable', 0),
(100, '2025-05-30', '00:00:00', 'Not Available', 'notavailable', 0),
(101, '2025-05-31', '00:00:00', 'Holiday', 'holiday', 0),
(102, '2025-06-02', '00:00:00', 'Not Available', 'notavailable', 0),
(103, '2025-06-03', '00:00:00', 'Holiday', 'holiday', 0),
(104, '2025-05-17', '00:00:00', 'Not Available', 'notavailable', 0),
(105, '2025-06-04', '00:00:00', 'Holiday', 'holiday', 0);

-- --------------------------------------------------------

--
-- Table structure for table `appointment_feedback`
--

CREATE TABLE `appointment_feedback` (
  `id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `appointment_feedback`
--

INSERT INTO `appointment_feedback` (`id`, `booking_id`, `user_id`, `rating`, `comment`, `created_at`) VALUES
(1, 29, 20, 5, 'dsagdfsa', '2025-08-24 17:01:46'),
(6, 26, 20, 5, 'dasfgas', '2025-08-24 17:02:06');

-- --------------------------------------------------------

--
-- Table structure for table `booking`
--

CREATE TABLE `booking` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `patient_name` varchar(100) NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `service_type` varchar(100) NOT NULL,
  `date` date NOT NULL,
  `time_slot` varchar(20) NOT NULL,
  `request_status` enum('pending','confirmed','declined','cancelled') DEFAULT 'pending',
  `appointment_status` enum('ongoing','completed','cancelled','null') DEFAULT 'null',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `doctor_id` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `patient_notes` text DEFAULT NULL,
  `is_returning_patient` tinyint(1) DEFAULT 0,
  `visit_number` int(11) DEFAULT 1,
  `cancel_reason` enum('patient_request','schedule_conflict','not_feeling_well','emergency','other') DEFAULT NULL,
  `cancel_note` text DEFAULT NULL,
  `cancelled_by` enum('patient','admin','doctor','system') DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `follow_up_of_booking_id` int(11) DEFAULT NULL,
  `follow_up_due_on` date DEFAULT NULL,
  `feedback_requested` tinyint(1) NOT NULL DEFAULT 0,
  `decline_reason` varchar(255) DEFAULT NULL,
  `decline_note` text DEFAULT NULL,
  `declined_by` varchar(50) DEFAULT NULL,
  `declined_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `booking`
--

INSERT INTO `booking` (`id`, `user_id`, `patient_name`, `contact_number`, `service_type`, `date`, `time_slot`, `request_status`, `appointment_status`, `created_at`, `doctor_id`, `notes`, `updated_at`, `patient_notes`, `is_returning_patient`, `visit_number`, `cancel_reason`, `cancel_note`, `cancelled_by`, `cancelled_at`, `follow_up_of_booking_id`, `follow_up_due_on`, `feedback_requested`, `decline_reason`, `decline_note`, `declined_by`, `declined_at`) VALUES
(18, 26, 'jesica', '09632117374', 'Consultation', '2025-06-03', '3:00-3:30PM', 'confirmed', 'cancelled', '2025-05-30 11:31:40', NULL, NULL, '2025-07-26 11:29:45', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(19, 21, 'Consultation', '09632117373', 'javascript', '2025-05-09', '4:00-4:30PM', 'confirmed', 'cancelled', '2025-05-30 11:37:11', NULL, NULL, '2025-07-26 11:29:49', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(20, 25, 'Juggernut', '09632117374', 'Postnatal Care', '2025-05-15', '4:00-4:30PM', 'confirmed', 'cancelled', '2025-05-30 12:23:30', NULL, NULL, '2025-07-26 11:29:47', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(21, 0, 'Jabol', '09123456789', 'Massage', '2025-06-04', '2:30-3:00PM', 'confirmed', 'completed', '2025-05-30 12:40:38', NULL, NULL, '2025-07-26 11:44:31', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(22, 20, 'Jerome', '09632117373', 'Prenatal Checkup', '2025-06-04', '4:30-5:00PM', 'confirmed', 'completed', '2025-05-30 16:30:06', NULL, NULL, '2025-05-30 16:37:26', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(23, 20, 'Jerome', '09632117373', 'javascript', '2025-05-09', '1:30-2:00PM', 'confirmed', 'completed', '2025-05-30 16:38:11', NULL, NULL, '2025-05-30 16:42:09', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(24, 20, 'Jerome', '09632117373', 'Consultation', '2025-05-15', '3:30-4:00PM', 'confirmed', 'completed', '2025-05-30 16:43:13', NULL, NULL, '2025-05-30 16:47:13', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(25, 0, 'Janice', '09480000011', 'General Checkup', '2025-06-04', '3:00-3:30PM', 'confirmed', 'completed', '2025-06-02 18:12:35', NULL, NULL, '2025-08-23 13:59:46', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(26, 20, 'Jerome', '09632117373', 'General Checkup', '2025-06-23', '2:30-3:00PM', 'confirmed', 'completed', '2025-06-22 19:24:35', NULL, NULL, '2025-08-24 17:02:06', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, NULL),
(27, 20, 'Jerome', '09632117373', 'General Checkup', '2025-08-28', '2:30-3:00PM', 'declined', 'null', '2025-08-23 14:01:15', NULL, NULL, '2025-08-24 13:40:15', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(28, 20, 'Jerome', '09632117373', 'General Checkup', '2025-08-28', '3:00-3:30PM', 'confirmed', 'cancelled', '2025-08-23 14:23:21', NULL, NULL, '2025-08-24 16:53:51', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(29, 20, 'Jerome', '09632117373', 'General Checkup', '2025-08-26', '4:00-4:30PM', 'confirmed', 'completed', '2025-08-24 13:41:00', NULL, NULL, '2025-08-24 16:41:28', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, NULL),
(30, 20, 'Jerome', '09632117373', 'javascript', '2025-08-29', '1:30-2:00PM', 'cancelled', 'cancelled', '2025-08-24 16:42:49', NULL, NULL, '2025-08-24 16:47:28', NULL, 0, 1, 'emergency', 'dsafdadfgfa', 'patient', '2025-08-24 16:47:28', NULL, NULL, 0, NULL, NULL, NULL, NULL),
(31, 20, 'Jerome', '09632117373', 'javascript', '2025-08-29', '2:30-3:00PM', 'confirmed', 'cancelled', '2025-08-24 17:14:49', NULL, NULL, '2025-08-30 13:29:14', NULL, 0, 1, '', 'gfsgfs', 'doctor', '2025-08-30 13:29:14', NULL, NULL, 0, NULL, NULL, NULL, NULL),
(32, 38, 'jeromelacson2020', '', 'General Checkup', '2025-08-30', '3:30-4:00PM', 'declined', 'null', '2025-08-30 13:47:28', NULL, NULL, '2025-08-30 13:47:42', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, 'Holiday/Closed', 'gg', 'admin', '2025-08-30 13:47:42'),
(33, 38, 'jeromelacson2020', '', 'javascript', '2025-08-31', '1:30-2:00PM', 'confirmed', 'completed', '2025-08-30 16:47:10', NULL, NULL, '2025-08-30 16:59:32', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL),
(34, 38, 'jeromelacson2020', '', 'Massage', '2025-09-03', '2:30-3:00PM', 'confirmed', 'completed', '2025-08-30 16:54:47', NULL, NULL, '2025-08-30 17:17:05', NULL, 0, 1, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `doctors`
--

CREATE TABLE `doctors` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `specialization` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `schedule` varchar(100) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `doctors`
--

INSERT INTO `doctors` (`id`, `name`, `specialization`, `email`, `phone`, `schedule`, `status`, `created_at`) VALUES
(6, 'Jovy', 'medic', 'lacsonjobielyn@gmail.com', '09632117374', '7-9', 'active', '2025-08-27 16:41:51');

-- --------------------------------------------------------

--
-- Table structure for table `medical_notes`
--

CREATE TABLE `medical_notes` (
  `id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `doctor_notes` text DEFAULT NULL,
  `diagnosis` varchar(500) DEFAULT NULL,
  `treatment_given` text DEFAULT NULL,
  `recommendations` text DEFAULT NULL,
  `next_appointment_suggestion` varchar(255) DEFAULT NULL,
  `vital_signs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`vital_signs`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `medical_notes`
--

INSERT INTO `medical_notes` (`id`, `booking_id`, `patient_id`, `doctor_notes`, `diagnosis`, `treatment_given`, `recommendations`, `next_appointment_suggestion`, `vital_signs`, `created_at`, `updated_at`) VALUES
(1, 33, 13, 'dafasd', 'dafdaf', 'dafdasdf', 'adfasd', 'dafsdaf', '{\"blood_pressure\":\"adsfads\",\"heart_rate\":\"dafas\",\"temperature\":\"dafdsf\",\"weight\":\"dafasd\",\"height\":\"adfasdf\"}', '2025-08-30 17:16:33', '2025-08-30 17:16:33'),
(2, 34, 13, 'dsafdaf', 'dsafsdaf', 'sdfasdf', 'sdfasdf', 'asdfasdf', '{\"blood_pressure\":\"asdfasdf\",\"heart_rate\":\"adfasdf\",\"temperature\":\"asdfasdf\",\"weight\":\"asdfasdf\",\"height\":\"asdfasdf\"}', '2025-08-30 17:17:05', '2025-08-30 17:17:05');

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `used` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `password_resets`
--

INSERT INTO `password_resets` (`id`, `email`, `token`, `expires_at`, `used`, `created_at`) VALUES
(1, 'jeromelacson2024@gmail.com', '36d599282d40eeec4ead6e09941f5a9cde837f12ca041e6a02000c834282ce05', '2025-08-30 19:21:42', 0, '2025-08-30 18:21:42'),
(2, 'jeromelacson2024@gmail.com', '4f645b341d0182803b4246f04cccd4538ef340252e628abb89db2e05853529c1', '2025-08-30 19:23:37', 0, '2025-08-30 18:23:37'),
(3, 'jeromelacson2020@gmail.com', 'a21b0ca8853628ddab70c1574aaabdff0a24126cc6b620f25c97bd285228b642', '2025-08-30 19:23:53', 0, '2025-08-30 18:23:53'),
(4, 'jeromelacson2020@gmail.com', 'ff0d6a7d71baa941972f1938893481b2939824f972dd919cd3b7b9272abfff7b', '2025-08-30 19:26:36', 0, '2025-08-30 18:26:36'),
(5, 'jeromelacson2024@gmail.com', '8e895d376013514189ac007ea5471c2ed2a729751c6e58a6632a71b73f182f5c', '2025-08-30 19:27:05', 0, '2025-08-30 18:27:05'),
(6, 'jeromelacson2024@gmail.com', '23aa14285ac2f0c2ac14216a69a3c2d514de1060bd9a02ef29f5a9c5d7cae593', '2025-08-30 19:32:24', 0, '2025-08-30 18:32:24'),
(7, 'jeromelacson2024@gmail.com', '395e446e18aa4f9140b2130576f5b31b81aee4ae1ac9fdf7f981d9d42c763f62', '2025-08-30 19:35:36', 0, '2025-08-30 18:35:36'),
(8, 'jeromelacson2024@gmail.com', 'c99204e8f5e65c4aa5e4837c8b6f52b1328865493094735dc8a36dea3f5fb378', '2025-08-30 19:40:17', 0, '2025-08-30 18:40:17'),
(9, 'jeromelacson2020@gmail.com', '3cf16689893c2f17a47a62805dceb529731737410d1d9a4ce77583494657f292', '2025-08-30 19:40:48', 0, '2025-08-30 18:40:48'),
(10, 'jeromelacson2024@gmail.com', '2a82cc8c9d1aab532869b95b22aacaaf4355e25301ccb8cf92f571847f5dac7b', '2025-08-30 19:43:26', 0, '2025-08-30 18:43:26'),
(11, 'jeromelacson2020@gmail.com', '86357995cc9c7544fc6a551702f773fb176dcc5aefa3ede1981b06865f0d9b5e', '2025-08-30 19:43:43', 0, '2025-08-30 18:43:43'),
(12, 'jeromelacson2024@gmail.com', 'b0909ae78ba5beb712e24016f907d5d2c8ca4fe00b4b02dfe8fe1529da409481', '2025-08-30 19:48:44', 0, '2025-08-30 18:48:44'),
(13, 'jeromelacson2020@gmail.com', '83644b6b66dcd583ea2f3e434f0e91d0eaecf3abf1398882e9e356846dca9829', '2025-08-30 19:48:57', 0, '2025-08-30 18:48:57'),
(14, 'jeromelacson2024@gmail.com', '777cd40418a0cbd008fe47507ad35f5aabc10d1898dde124e4c86352c1930054', '2025-08-30 19:49:39', 0, '2025-08-30 18:49:39'),
(15, 'jeromelacson2024@gmail.com', '2cb88ea4d019644936225fe44b386c9d9b48ea9834671039877aab15ca428470', '2025-08-30 18:53:10', 1, '2025-08-30 18:51:53'),
(16, 'jeromelacson2020@gmail.com', 'c4a6c14c05cb86706ec3ef2b39a8bb9b90ba38456d7dd96d2dedefc1b55a2466', '2025-09-01 19:17:14', 0, '2025-09-01 18:17:14'),
(17, 'jeromelacson2020@gmail.com', '496ce2b9075c7500a893b7ef59ebbb233dcc30dbbe770219d372b4d79fb40710', '2025-09-01 19:18:54', 0, '2025-09-01 18:18:54'),
(18, 'jeromelacson2024@gmail.com', '69aaff683f8dfd5d764f891dcebbc0b21cd58e814b06ba7b92e87006870e0777', '2025-09-01 19:19:13', 0, '2025-09-01 18:19:13'),
(19, 'jeromelacson2020@gmail.com', 'e167c273e9b3a51d7cf3ba4af0cec27fa3a5ad666d9e3054346aec7c710c4bef', '2025-09-01 19:23:13', 0, '2025-09-01 18:23:13'),
(20, 'jeromelacson2024@gmail.com', '562d836f82b5ba1c752af305e95ea13bb1c33308cc8af6449623380738be0c16', '2025-09-01 19:23:33', 0, '2025-09-01 18:23:33'),
(21, 'jeromelacson2024@gmail.com', 'd0ff81105bcac4ce94cf1dfed34f9a38e17efe70ad5eccb9e9c39a808ed36a14', '2025-09-01 19:26:04', 0, '2025-09-01 18:26:04');

-- --------------------------------------------------------

--
-- Table structure for table `patients`
--

CREATE TABLE `patients` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `age` int(3) DEFAULT NULL,
  `gender` enum('male','female','other') NOT NULL,
  `address` text DEFAULT NULL,
  `medical_history` text DEFAULT NULL,
  `last_visit` date DEFAULT NULL,
  `total_visits` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `profile_picture` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `patients`
--

INSERT INTO `patients` (`id`, `user_id`, `name`, `email`, `phone`, `age`, `gender`, `address`, `medical_history`, `last_visit`, `total_visits`, `created_at`, `updated_at`, `profile_picture`) VALUES
(1, 20, 'Jerome', 'User@gmail.com', '09632117373', 20, 'male', 'pulido', NULL, NULL, 0, '2025-05-30 10:00:08', NULL, NULL),
(2, 26, 'jesica', 'User@gmail.com', '09632117374', 22, 'female', 'pul', NULL, NULL, 0, '2025-05-30 11:22:38', '2025-05-30 11:23:24', NULL),
(3, 21, 'Consultation', 'Admin@gmail.com', '09632117373', 22, 'female', '22', NULL, NULL, 0, '2025-05-30 11:37:01', '2025-06-03 07:01:36', NULL),
(4, NULL, 'Juggernut', 'Jeromelacson2024@gmail.com', '09632117374', 40, 'female', 'uk', NULL, NULL, 0, '2025-05-30 12:22:51', NULL, NULL),
(5, 29, 'User5', 'User5@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-05-30 12:32:36', NULL, NULL),
(6, NULL, 'jeromelacson2020', 'jeromelacson2020@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 14:44:21', NULL, NULL),
(7, NULL, 'Nigga', 'Nigga@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 14:53:43', NULL, NULL),
(8, NULL, 'jeromelacson2020', 'jeromelacson2020@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 15:03:19', NULL, NULL),
(9, NULL, 'Nigga', 'Nigga@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 15:03:55', NULL, NULL),
(10, NULL, 'Nigga', 'Nigga@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 15:04:49', NULL, NULL),
(11, NULL, 'jeromelacson2020', 'jeromelacson2020@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 15:59:55', NULL, NULL),
(12, NULL, 'jeromelacson2024', 'jeromelacson2024@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 16:03:09', NULL, NULL),
(13, 38, 'jeromelacson2020', 'jeromelacson2020@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 16:13:03', '2025-09-01 19:02:25', 'profile-1756753345955-827975544.png'),
(14, 39, 'Nigga', 'Nigga@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-27 16:23:39', NULL, NULL),
(15, 41, 'jeromelacson2024', 'jeromelacson2024@gmail.com', '', NULL, 'male', NULL, NULL, NULL, 0, '2025-08-30 18:21:07', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `duration` int(11) DEFAULT 30,
  `image` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `price` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `services`
--

INSERT INTO `services` (`id`, `name`, `description`, `duration`, `image`, `status`, `created_at`, `updated_at`, `price`) VALUES
(1, 'Newborn Care', 'Newborn care involves routine health checks to monitor the baby’s development and immediate health needs, including vaccinations. Feeding support is offered for both breastfeeding and formula feeding, while newborn monitoring tracks essential indicators such as weight and jaundice to ensure the baby is healthy.', 30, '/uploads/image-1756577839359-566529468.jpg', 'active', '2025-05-23 17:17:15', '2025-08-30 18:17:19', 0.00),
(2, 'Maternity and Postpartum Care', '\r\nMaternity and postpartum care services include assistance during childbirth, whether vaginal or cesarean, and routine health assessments for the mother after delivery. Lactation support helps with breastfeeding, including latching and managing milk supply. Postpartum depression screening ensures the mental well-being of the mother, and pelvic floor health services provide recovery exercises and therapy to strengthen muscles affected by childbirth.\r\n', 30, '/uploads/image-1756577976771-161515341.jpg', 'active', '2025-05-23 17:17:15', '2025-08-30 18:19:36', 0.00),
(4, 'Diagnostic and Laboratory Services', 'Diagnostic services provide routine blood tests to check for anemia, glucose levels, and other common postpartum health concerns. Urine tests help detect infections or monitor kidney function, while ultrasounds are used to assess uterine recovery or identify any complications.', 45, '/uploads/image-1756577957192-245637948.jpg', 'active', '2025-05-23 17:17:15', '2025-08-30 18:19:17', 0.00),
(5, 'Physical Recovery', 'Physical recovery services include postpartum therapy, with a focus on pelvic floor rehabilitation and general physical recovery from childbirth. Nutrition counseling is also available to help mothers regain strength, support lactation, and ensure a healthy postpartum diet.', 30, '/uploads/image-1756577915907-963204128.jpg', 'active', '2025-05-25 07:23:49', '2025-08-30 18:18:35', 90.00),
(7, 'Family Planning and Reproductive Health', 'Postpartum family planning services provide counseling on birth control options, while fertility counseling offers guidance on family planning and conception after childbirth, helping parents make informed decisions about their next steps.', 30, '/uploads/image-1756577876123-735300346.jpg', 'active', '2025-05-25 09:30:03', '2025-08-30 18:17:56', 80.00);

-- --------------------------------------------------------

--
-- Table structure for table `slots`
--

CREATE TABLE `slots` (
  `id` int(11) NOT NULL,
  `date` date NOT NULL,
  `time_slot` varchar(20) NOT NULL,
  `status` enum('available','booked','not_available','holiday') DEFAULT 'available',
  `booking_id` int(11) DEFAULT NULL,
  `service_type` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `slots`
--

INSERT INTO `slots` (`id`, `date`, `time_slot`, `status`, `booking_id`, `service_type`, `created_at`) VALUES
(1, '2025-05-23', '8:30-9:00AM', 'booked', NULL, NULL, '2025-05-23 15:08:55'),
(2, '2025-05-23', '11:00-11:30AM', 'booked', NULL, NULL, '2025-05-23 15:09:53'),
(3, '2025-05-31', '10:00-10:30AM', 'booked', NULL, NULL, '2025-05-23 16:37:01'),
(4, '2025-05-25', '10:30-11:00AM', 'booked', NULL, NULL, '2025-05-25 07:33:28'),
(5, '2025-05-15', '3:00-3:30PM', 'booked', NULL, NULL, '2025-05-30 08:18:53'),
(6, '2025-06-03', '3:30-4:00PM', 'booked', NULL, NULL, '2025-05-30 10:17:55'),
(7, '2025-06-03', '4:00-4:30PM', 'booked', NULL, NULL, '2025-05-30 11:07:49'),
(8, '2025-06-04', '2:30-3:00PM', 'booked', 21, NULL, '2025-05-30 12:40:38'),
(9, '2025-06-04', '3:00-3:30PM', 'booked', 25, NULL, '2025-06-02 18:12:35');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','doctor','admin') NOT NULL DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `doctor_id` int(11) DEFAULT NULL,
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `email_verification_token` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `created_at`, `doctor_id`, `email_verified`, `email_verification_token`) VALUES
(20, 'User', 'User@gmail.com', '$2b$10$2v.jg0ZXYb02RberhNFA5eW5KKr4/53h.3MXx1ItFkaLqJwz5XLZO', 'user', '2025-03-16 06:20:06', NULL, 0, NULL),
(21, 'Admin', 'Admin@gmail.com', '$2b$10$PFtZ/ikp0H5ufCLJvounU.YMFws7RaXCuAMmakoOWIjDIjgK7vqMK', 'admin', '2025-03-19 08:17:38', NULL, 0, NULL),
(26, 'User2@gmail.com', 'User2@gmail.com', '$2b$10$2J8aLDvA1BJhA99nKVfEVOp/vCtv5/MYwx8JgE5t7NCt/kp5bLis2', 'user', '2025-05-30 10:59:51', NULL, 0, NULL),
(27, 'User3@gmail.com', 'User3@gmail.com', '$2b$10$Wv4Rtg.0N/dp8tA8kdcF6.Riej5.Q3ncuKg.tLN03vBr4u9aWQ2hm', 'user', '2025-05-30 11:00:28', NULL, 0, NULL),
(28, 'User4@gmail.com', 'User4@gmail.com', '$2b$10$KcAhH1.Ll3BEbQFplIFkG.YE.r3y1jLkUG5UefaXjJnjNoW3wL/9q', 'user', '2025-05-30 11:02:41', NULL, 0, NULL),
(29, '', 'User5@gmail.com', '$2b$10$tE8UcHjTOUR5gs9pVKcXxeM1DnIc6etfWIFKnXw2UBsRgFfge41qu', 'user', '2025-05-30 12:32:36', NULL, 0, NULL),
(38, '', 'jeromelacson2020@gmail.com', '$2b$10$JfL5/poYkQrKr/3GBnk6JeOrP66H9QhuYIFkY4briXkKWCv1OdIgG', 'user', '2025-08-27 16:13:03', NULL, 1, NULL),
(39, '', 'Nigga@gmail.com', '$2b$10$6sKdjzd1QvXE9IzOl0Opku5PvY66wk9kKMEmYPOVPbkcCkenNOwR2', 'user', '2025-08-27 16:23:39', NULL, 0, 'dfa33fa1a72044212392b081878aaa423ddd9c60b7ee2e3907bc612b569b6fad'),
(40, 'Jovy', 'lacsonjobielyn@gmail.com', '$2b$10$QtmQ6qKzY2OIfzkAhueNOuSpDglnEQ.Peiy885ttvhotLrn/tBET2', 'doctor', '2025-08-27 16:42:03', 6, 1, NULL),
(41, '', 'jeromelacson2024@gmail.com', '$2b$10$SWx95aWS0yEUEr7CZvsEqeDS0yOs.UvUpQUJvn0dRExUvVQcOOX8q', 'user', '2025-08-30 18:21:07', NULL, 1, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `waitlist`
--

CREATE TABLE `waitlist` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `service_type` varchar(100) NOT NULL,
  `preferred_date` date NOT NULL,
  `time_window` enum('morning','afternoon','any') DEFAULT 'any',
  `priority` int(11) NOT NULL DEFAULT 0,
  `status` enum('active','notified','fulfilled','cancelled') NOT NULL DEFAULT 'active',
  `matched_booking_id` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `notified_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `waitlist`
--

INSERT INTO `waitlist` (`id`, `user_id`, `service_type`, `preferred_date`, `time_window`, `priority`, `status`, `matched_booking_id`, `notes`, `created_at`, `notified_at`) VALUES
(1, 20, 'javascript', '2025-08-29', 'any', 0, 'active', NULL, NULL, '2025-08-24 16:42:44', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_logs`
--
ALTER TABLE `admin_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `admin_id` (`admin_id`);

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `appointment_feedback`
--
ALTER TABLE `appointment_feedback`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_feedback_booking` (`booking_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `booking`
--
ALTER TABLE `booking`
  ADD PRIMARY KEY (`id`),
  ADD KEY `doctor_id` (`doctor_id`),
  ADD KEY `idx_booking_followup_parent` (`follow_up_of_booking_id`),
  ADD KEY `idx_booking_user_date` (`user_id`,`date`),
  ADD KEY `idx_booking_status_date` (`date`,`request_status`,`appointment_status`);

--
-- Indexes for table `doctors`
--
ALTER TABLE `doctors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_id` (`booking_id`),
  ADD KEY `medical_notes_ibfk_2` (`patient_id`);

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_token` (`token`),
  ADD KEY `idx_expires` (`expires_at`);

--
-- Indexes for table `patients`
--
ALTER TABLE `patients`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `slots`
--
ALTER TABLE `slots`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_date_time` (`date`,`time_slot`),
  ADD KEY `booking_id` (`booking_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `waitlist`
--
ALTER TABLE `waitlist`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `matched_booking_id` (`matched_booking_id`),
  ADD KEY `idx_waitlist_date_status` (`preferred_date`,`status`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_logs`
--
ALTER TABLE `admin_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=106;

--
-- AUTO_INCREMENT for table `appointment_feedback`
--
ALTER TABLE `appointment_feedback`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `booking`
--
ALTER TABLE `booking`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `doctors`
--
ALTER TABLE `doctors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `medical_notes`
--
ALTER TABLE `medical_notes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `patients`
--
ALTER TABLE `patients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `slots`
--
ALTER TABLE `slots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT for table `waitlist`
--
ALTER TABLE `waitlist`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `admin_logs`
--
ALTER TABLE `admin_logs`
  ADD CONSTRAINT `admin_logs_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `appointment_feedback`
--
ALTER TABLE `appointment_feedback`
  ADD CONSTRAINT `appointment_feedback_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `booking` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `appointment_feedback_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `booking`
--
ALTER TABLE `booking`
  ADD CONSTRAINT `booking_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_booking_followup_parent` FOREIGN KEY (`follow_up_of_booking_id`) REFERENCES `booking` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD CONSTRAINT `medical_notes_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `booking` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `medical_notes_ibfk_2` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `patients`
--
ALTER TABLE `patients`
  ADD CONSTRAINT `patients_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `slots`
--
ALTER TABLE `slots`
  ADD CONSTRAINT `slots_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `booking` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `waitlist`
--
ALTER TABLE `waitlist`
  ADD CONSTRAINT `waitlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `waitlist_ibfk_2` FOREIGN KEY (`matched_booking_id`) REFERENCES `booking` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
