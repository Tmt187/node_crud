-- phpMyAdmin SQL Dump
-- version 5.0.4
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Oct 03, 2025 at 05:00 PM
-- Server version: 8.0.24
-- PHP Version: 7.4.27

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `vikasdeep_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `nodeusers`
--

CREATE TABLE `nodeusers` (
  `id` int NOT NULL,
  `fname` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `lname` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `email` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `pass` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `image` varchar(100) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `state` varchar(100) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `gender` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `language` varchar(100) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL,
  `address` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

--
-- Dumping data for table `nodeusers`
--

INSERT INTO `nodeusers` (`id`, `fname`, `lname`, `email`, `pass`, `image`, `state`, `gender`, `language`, `address`) VALUES
(1, 'Catherine', 'Reyes', 'howy@mailinator.com', '$2b$10$ftYUWJVYnobMgbzbQljkmecwyJOneOQ33qMmnnlAnd9KnMFFDqPvm', '1755497990594.png', 'bihar', 'f', 'python', 'Ex veniam aperiam m'),
(2, 'Evangelineaaa', 'Diaz', 'wumolaziv@mailinator.com', '$2b$10$CMZ2HmsizhXZ7nlkwehMKuwotXpltVCm.S4riMW74tx7n.j/Kw5fu', '1755498115253.jpg', 'Assam', 'f', 'js,python', 'Ipsam ut harum qui n'),
(9, 'Jonah', 'Mckinneya', 'tyfag@mailinator.com', '$2b$10$3Yrx.j5BaAa3WDDFiXV8/Oa3B5umBjSpipso6g2sKzsNyNhPj75S2', '1755845355512.png', 'Assam', 'f', 'java,js,python', 'Exercitationem sit t'),
(11, 'Yvette', 'Duke', 'rinoru@mailinator.com', '$2b$10$RD7xsHuIe5c6rdHmHIMbE.lWHgDVldAV1QgwkmVx4np3LI6lh9Tde', '1755845176874.jpg', 'Kerala', 'f', 'js,python', 'Est velit nisi persp'),
(12, 'Adrian', 'Wright', 'cumimop@mailinator.com', '$2b$10$TPbsOPQQp3biGzlD3e4rcOIopzpLcqfI9f51cjHEQyWCpOkb4fQIS', '1759469627379.png', 'Assam', 'm', 'php,java', 'Pariatur Tempora cu'),
(13, 'Colin', 'Lloyd', 'qocujequv@mailinator.com', '$2b$10$eHBQR14pJUYWpnkX9TJIze0jui29rWJ3P6JX6P7tEXSr569ou9Usm', '1759480676540.png', 'Andhra Pradesh', 'f', 'java,js,python', 'Incididunt fugit qu');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `nodeusers`
--
ALTER TABLE `nodeusers`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `nodeusers`
--
ALTER TABLE `nodeusers`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
