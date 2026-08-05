-- Synthetic sample matching the legacy Abfrage3 MySQL schema (reverse-engineered
-- from the old database.class.php / database/*.class.php files), used only to
-- exercise migrate-mysql-to-firestore.ts locally. Not real user data.

DROP TABLE IF EXISTS `server_request`;
DROP TABLE IF EXISTS `list_usage`;
DROP TABLE IF EXISTS `answer`;
DROP TABLE IF EXISTS `label_attachment`;
DROP TABLE IF EXISTS `label`;
DROP TABLE IF EXISTS `share`;
DROP TABLE IF EXISTS `word`;
DROP TABLE IF EXISTS `list`;
DROP TABLE IF EXISTS `relationship`;
DROP TABLE IF EXISTS `login`;
DROP TABLE IF EXISTS `user_settings`;
DROP TABLE IF EXISTS `user`;

CREATE TABLE `user` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `firstname` VARCHAR(100),
  `lastname` VARCHAR(100),
  `email` VARCHAR(255),
  `password` VARCHAR(40),
  `salt` BIGINT,
  `reg_time` BIGINT,
  `hash` VARCHAR(40),
  `active` TINYINT DEFAULT 1,
  `email_confirmed` TINYINT DEFAULT 1
);

CREATE TABLE `user_settings` (
  `user` INT,
  `ads_enabled` TINYINT DEFAULT 1,
  `newsletter_enabled` TINYINT DEFAULT 0
);

CREATE TABLE `relationship` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user1` INT,
  `user2` INT,
  `time` BIGINT,
  `type` TINYINT
);

CREATE TABLE `list` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(200),
  `creator` INT,
  `comment` VARCHAR(500),
  `language1` VARCHAR(50),
  `language2` VARCHAR(50),
  `creation_time` BIGINT,
  `active` TINYINT DEFAULT 1
);

CREATE TABLE `word` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `list` INT,
  `language1` VARCHAR(500),
  `language2` VARCHAR(500),
  `comment` VARCHAR(1000),
  `time` BIGINT,
  `user` INT,
  `status` TINYINT DEFAULT 1
);

CREATE TABLE `share` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user` INT,
  `list` INT,
  `permissions` TINYINT,
  `time` BIGINT
);

CREATE TABLE `label` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(200),
  `user` INT,
  `parent` INT DEFAULT 0,
  `active` TINYINT DEFAULT 1
);

CREATE TABLE `label_attachment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `list` INT,
  `label` INT,
  `active` TINYINT DEFAULT 1
);

CREATE TABLE `answer` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user` INT,
  `word` INT,
  `correct` TINYINT,
  `direction` TINYINT,
  `type` TINYINT,
  `time` BIGINT
);

CREATE TABLE `list_usage` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user` INT,
  `list` INT,
  `time` BIGINT
);

-- Two users: alice (password "alicepw1", salt 555555) and bob (password
-- "bobpassw", salt 777777).
INSERT INTO `user` (`id`, `firstname`, `lastname`, `email`, `password`, `salt`, `reg_time`, `hash`, `active`, `email_confirmed`) VALUES
  (1, 'Alice', 'Anderson', 'alice@example.com', 'a2e3c23a02f01d2d7af3ac85b55efb30e3bb7b9b', 555555, 1600000000, 'somehash1', 1, 1),
  (2, 'Bob', 'Brown', 'bob@example.com', '104bb8c79b50219bec8c07088973b8dcb7ee5d0c', 777777, 1600000100, 'somehash2', 1, 1);

INSERT INTO `user_settings` (`user`, `ads_enabled`, `newsletter_enabled`) VALUES
  (1, 1, 1),
  (2, 0, 0);

INSERT INTO `relationship` (`user1`, `user2`, `time`, `type`) VALUES
  (1, 2, 1600000200, 1);

INSERT INTO `list` (`id`, `name`, `creator`, `comment`, `language1`, `language2`, `creation_time`, `active`) VALUES
  (1, 'Spanish vocab', 1, '', 'English', 'Spanish', 1600000300, 1),
  (2, 'Deleted list', 1, '', 'English', 'French', 1600000300, 0);

INSERT INTO `word` (`id`, `list`, `language1`, `language2`, `comment`, `time`, `user`, `status`) VALUES
  (1, 1, 'hello', 'hola', '', 1600000400, 1, 1),
  (2, 1, 'goodbye', 'adios', '', 1600000400, 1, 1),
  (3, 1, 'removed word', 'palabra eliminada', '', 1600000400, 1, 0);

INSERT INTO `share` (`user`, `list`, `permissions`, `time`) VALUES
  (2, 1, 1, 1600000500);

INSERT INTO `label` (`id`, `name`, `user`, `parent`, `active`) VALUES
  (1, 'Favorites', 1, 0, 1);

INSERT INTO `label_attachment` (`list`, `label`, `active`) VALUES
  (1, 1, 1);

INSERT INTO `answer` (`user`, `word`, `correct`, `direction`, `type`, `time`) VALUES
  (1, 1, 1, 1, 1, 1600000600),
  (1, 1, 0, 1, 1, 1600000500);

INSERT INTO `list_usage` (`user`, `list`, `time`) VALUES
  (1, 1, 1600000700);
