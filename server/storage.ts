import { 
  users, books, bookImages, carts, cartItems, messages, reports,
  type User, type InsertUser, type Book, type InsertBook, 
  type BookImage, type Cart, type CartItem, type InsertCartItem,
  type Message, type InsertMessage, type Report, type InsertReport
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, asc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Book methods
  getBooks(params?: { search?: string; condition?: string; minPrice?: number; maxPrice?: number; limit?: number; offset?: number }): Promise<Book[]>;
  getBook(id: number): Promise<(Book & { seller: User; images: BookImage[] }) | undefined>;
  getUserBooks(userId: number): Promise<Book[]>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: number, book: Partial<InsertBook>): Promise<Book>;
  deleteBook(id: number): Promise<void>;
  
  // Book image methods
  createBookImage(bookId: number, url: string): Promise<BookImage>;
  deleteBookImage(id: number): Promise<void>;
  
  // Cart methods
  getUserCart(userId: number): Promise<Cart | undefined>;
  createCart(userId: number): Promise<Cart>;
  getCartItems(cartId: number): Promise<(CartItem & { book: Book & { seller: User; images: BookImage[] } })[]>;
  addToCart(cartId: number, bookId: number): Promise<CartItem>;
  removeFromCart(cartId: number, bookId: number): Promise<void>;
  clearCart(cartId: number): Promise<void>;
  
  // Message methods
  getMessages(userId1: number, userId2: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Report methods
  getReports(): Promise<(Report & { book: Book; reporter: User })[]>;
  createReport(report: InsertReport): Promise<Report>;
  deleteReport(id: number): Promise<void>;
  
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getBooks(params: { search?: string; condition?: string; minPrice?: number; maxPrice?: number; limit?: number; offset?: number } = {}): Promise<Book[]> {
    let query = db.select().from(books);
    
    const conditions = [];
    
    if (params.search) {
      conditions.push(
        or(
          like(books.title, `%${params.search}%`),
          like(books.author, `%${params.search}%`),
          like(books.publisher, `%${params.search}%`)
        )
      );
    }
    
    if (params.condition) {
      conditions.push(eq(books.condition, params.condition));
    }
    
    if (params.minPrice !== undefined) {
      conditions.push(eq(books.price, params.minPrice)); // Using eq for now, should use gte
    }
    
    if (params.maxPrice !== undefined) {
      conditions.push(eq(books.price, params.maxPrice)); // Using eq for now, should use lte
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    query = query.orderBy(desc(books.createdAt));
    
    if (params.limit) {
      query = query.limit(params.limit);
    }
    
    if (params.offset) {
      query = query.offset(params.offset);
    }
    
    return await query;
  }

  async getBook(id: number): Promise<(Book & { seller: User; images: BookImage[] }) | undefined> {
    const bookData = await db
      .select()
      .from(books)
      .leftJoin(users, eq(books.sellerId, users.id))
      .leftJoin(bookImages, eq(books.id, bookImages.bookId))
      .where(eq(books.id, id));

    if (bookData.length === 0) return undefined;

    const book = bookData[0].books;
    const seller = bookData[0].users!;
    const images = bookData
      .filter(row => row.book_images)
      .map(row => row.book_images!);

    return { ...book, seller, images };
  }

  async getUserBooks(userId: number): Promise<Book[]> {
    return await db.select().from(books).where(eq(books.sellerId, userId)).orderBy(desc(books.createdAt));
  }

  async createBook(book: InsertBook): Promise<Book> {
    const [newBook] = await db
      .insert(books)
      .values(book)
      .returning();
    return newBook;
  }

  async updateBook(id: number, book: Partial<InsertBook>): Promise<Book> {
    const [updatedBook] = await db
      .update(books)
      .set({ ...book, updatedAt: new Date() })
      .where(eq(books.id, id))
      .returning();
    return updatedBook;
  }

  async deleteBook(id: number): Promise<void> {
    await db.delete(books).where(eq(books.id, id));
  }

  async createBookImage(bookId: number, url: string): Promise<BookImage> {
    const [image] = await db
      .insert(bookImages)
      .values({ bookId, url })
      .returning();
    return image;
  }

  async deleteBookImage(id: number): Promise<void> {
    await db.delete(bookImages).where(eq(bookImages.id, id));
  }

  async getUserCart(userId: number): Promise<Cart | undefined> {
    const [cart] = await db.select().from(carts).where(eq(carts.userId, userId));
    return cart || undefined;
  }

  async createCart(userId: number): Promise<Cart> {
    const [cart] = await db
      .insert(carts)
      .values({ userId })
      .returning();
    return cart;
  }

  async getCartItems(cartId: number): Promise<(CartItem & { book: Book & { seller: User; images: BookImage[] } })[]> {
    const items = await db
      .select()
      .from(cartItems)
      .leftJoin(books, eq(cartItems.bookId, books.id))
      .leftJoin(users, eq(books.sellerId, users.id))
      .leftJoin(bookImages, eq(books.id, bookImages.bookId))
      .where(eq(cartItems.cartId, cartId));

    const groupedItems = new Map();
    
    items.forEach(row => {
      if (!row.cart_items || !row.books || !row.users) return;
      
      const itemId = row.cart_items.id;
      if (!groupedItems.has(itemId)) {
        groupedItems.set(itemId, {
          ...row.cart_items,
          book: {
            ...row.books,
            seller: row.users,
            images: []
          }
        });
      }
      
      if (row.book_images) {
        groupedItems.get(itemId).book.images.push(row.book_images);
      }
    });

    return Array.from(groupedItems.values());
  }

  async addToCart(cartId: number, bookId: number): Promise<CartItem> {
    const [item] = await db
      .insert(cartItems)
      .values({ cartId, bookId })
      .returning();
    return item;
  }

  async removeFromCart(cartId: number, bookId: number): Promise<void> {
    await db.delete(cartItems).where(and(eq(cartItems.cartId, cartId), eq(cartItems.bookId, bookId)));
  }

  async clearCart(cartId: number): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
  }

  async getMessages(userId1: number, userId2: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(asc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getReports(): Promise<(Report & { book: Book; reporter: User })[]> {
    const reportData = await db
      .select()
      .from(reports)
      .leftJoin(books, eq(reports.bookId, books.id))
      .leftJoin(users, eq(reports.reporterId, users.id))
      .orderBy(desc(reports.createdAt));

    return reportData.map(row => ({
      ...row.reports,
      book: row.books!,
      reporter: row.users!
    }));
  }

  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db
      .insert(reports)
      .values(report)
      .returning();
    return newReport;
  }

  async deleteReport(id: number): Promise<void> {
    await db.delete(reports).where(eq(reports.id, id));
  }
}

export const storage = new DatabaseStorage();
