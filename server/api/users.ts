import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getUsers() {
  try {
    const users = await prisma.student.findMany();
    return users;
  } catch (error) {
    throw new Error("Failed to fetch users");
  }
}
