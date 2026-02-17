import { logError } from "./logger.js"

//============================================================================
// EXERCISE 5: The Identity Crisis - Order IDs
//
// ANTI-PATTERN: Using a plain `string` for an identifier. Nothing enforces
// format, non-emptiness, or uniqueness. Duplicate and empty IDs slip through.
//
// DDD FIX: Model identity as a dedicated Value Object with a controlled
// creation strategy. In DDD, the identity of an Entity is a first-class
// concept -- it deserves its own type.
//
// HINT - Branded type + factory:
//   type OrderId = string & { readonly __brand: unique symbol }
//
//   // Option A: Enforce a format (e.g., "ORD-" prefix + numeric)
//   function createOrderId(raw: string): OrderId {
//       if (!/^ORD-\d{5,}$/.test(raw))
//           throw new Error("OrderId must match ORD-XXXXX format")
//       return raw as OrderId
//   }
//
//   // Option B: Generate guaranteed-unique IDs (UUID-based)
//   function generateOrderId(): OrderId {
//       return `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` as OrderId
//   }
//
// For uniqueness across a collection, use a Repository pattern: the
// Repository is responsible for ensuring no two Entities share an ID.
// This separates identity validation (Value Object) from uniqueness
// enforcement (Repository).
// ============================================================================

export type OrderId = string & { readonly __brand: "OrderId" }

// Enforce format: ORD-XXXXX (at least 5 digits)
export function createOrderId(raw: string): OrderId {
	const normalized = raw.trim()

	if (!/^ORD-\d{5,}$/.test(normalized)) {
		throw new Error("OrderId must match format ORD-XXXXX (at least 5 digits)")
	}

	return normalized as OrderId
}

// Optional generator for new IDs
export function generateOrderId(): OrderId {
	const id = `ORD-${Date.now()}`
	return id as OrderId
}

type Order = {
	orderId: OrderId
	customerName: string
	total: number
}

class OrderRepository {
	private orders = new Map<OrderId, Order>()

	save(order: Order): void {
		if (this.orders.has(order.orderId)) {
			throw new Error(`Duplicate OrderId: ${order.orderId}`)
		}

		this.orders.set(order.orderId, order)
	}

	getAll(): Order[] {
		return Array.from(this.orders.values())
	}
}

export function exercise5_IdentityCrisis() {

	// TODO: Replace `string` with an OrderId branded type.
	// Use a factory function that enforces a consistent format.
	// Consider who is responsible for uniqueness (hint: Repository pattern).

	// What makes a valid order ID? Nothing enforced!
	const repo = new OrderRepository()

	repo.save({
		orderId: createOrderId(""),
		customerName: "Alice",
		total: 25,
	})

	repo.save({
		orderId: createOrderId("12345"),
		customerName: "Bob",
		total: 30,
	})

	repo.save({
		orderId: createOrderId("not-a-number"),
		customerName: "Charlie",
		total: 15,
	})
	repo.save({
		orderId: createOrderId("ORD-1000"),
		customerName: "Charles",
		total: 15,
	})
	repo.save({
		orderId: createOrderId("ORD-1000"),
		customerName: "jaimie",
		total: 15,
	})


	logError(5, "Repository enforces uniqueness", {
		orders: repo.getAll(),
	})
}
