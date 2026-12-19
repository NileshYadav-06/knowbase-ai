-- Written by hand: sort names the way people expect (apple, Zebra),
-- not by character code (Zebra, apple)
ALTER TABLE "Document" ALTER COLUMN "name" TYPE TEXT COLLATE "und-x-icu";
