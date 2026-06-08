import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const customerNames = [
  "Sarah Johnson", "James Mwangi", "Grace Akello", "David Okello", "Faith Namugenyi",
  "Peter Wasswa", "Ruth Nakato", "John Mukasa", "Esther Nambi", "Samuel Ssempijja",
  "Mary Nakibuule", "Joseph Kato", "Phionah Nakanwagi", "Robert Ssenyonga", "Sarah Nabatanzi",
  "Daniel Kizza", "Martha Nalwadda", "Andrew Muwonge", "Catherine Nansubuga", "Fred Ssali",
]

const services = [
  "Hair Consultation", "Massage Therapy", "Facial Treatment", "Manicure & Pedicure",
  "Makeup Session", "Dental Checkup", "Consultation", "Product Demo",
  "Fitness Session", "Nutrition Plan",
]

const orderItems = [
  ["Product A", "Product B"],
  ["Service Package", "Add-on"],
  ["Starter Kit", "Premium Box"],
  ["Basic Plan", "Extra Item"],
  ["Bundle Deal"],
]

const autoReplies = [
  { keyword: "Price", response: "Hello 👋\n\nThank you for contacting us.\n\nOur pricing starts at UGX 20,000. A staff member will assist you shortly with a detailed quote." },
  { keyword: "Hours", response: "Hello 👋\n\nWe are open:\nMonday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 4:00 PM\nSunday: Closed" },
  { keyword: "Location", response: "Hello 👋\n\nWe are located at:\nPlot 12, Kampala Road\nKampala, Uganda\n\nFind us on Google Maps for directions." },
  { keyword: "Book", response: "Hello 👋\n\nThank you for your interest!\n\nYou can book an appointment through our booking system. A staff member will confirm your appointment shortly." },
  { keyword: "Help", response: "Hello 👋\n\nWe are here to help! Please let us know what you need assistance with, and a staff member will respond shortly." },
]

async function main() {
  console.log("🌱 Seeding database...")

  // Clean existing data
  await prisma.message.deleteMany()
  await prisma.conversation.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.order.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.automationRule.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.business.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12)
  const admin = await prisma.user.create({
    data: {
      fullName: "System Admin",
      email: "admin@chatflow.com",
      password: adminPassword,
      role: "admin",
    },
  })
  console.log("  ✓ Admin created: admin@chatflow.com / admin123")

  // Create demo business owner
  const ownerPassword = await bcrypt.hash("demo123", 12)
  const owner = await prisma.user.create({
    data: {
      fullName: "Demo Owner",
      email: "demo@chatflow.com",
      password: ownerPassword,
      role: "owner",
      business: {
        create: {
          businessName: "ChatFlow Demo Shop",
          phoneNumber: "+256 700 123 456",
          email: "info@chatflowdemo.com",
          industry: "Retail",
          address: "Plot 42, Acacia Avenue, Kampala",
        },
      },
    },
    include: { business: true },
  })
  console.log("  ✓ Demo owner created: demo@chatflow.com / demo123")

  const businessId = owner.business!.id

  // Create subscription
  await prisma.subscription.create({
    data: {
      businessId,
      plan: "business",
      active: true,
    },
  })

  // Create customers
  const customers = []
  for (const name of customerNames) {
    const customer = await prisma.customer.create({
      data: {
        name,
        phone: `+256 7${Math.floor(Math.random() * 100)} ${String(Math.floor(Math.random() * 10000000)).padStart(7, "0")}`,
        email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
        tags: ["vip", "regular", "new", "wholesale", "returning"][Math.floor(Math.random() * 5)],
        notes: Math.random() > 0.5 ? "Prefers WhatsApp communication" : null,
        businessId,
      },
    })
    customers.push(customer)
  }
  console.log(`  ✓ ${customers.length} customers created`)

  // Create conversations and messages
  const messageTemplates = [
    "Hello! I'd like to know more about your services.",
    "What are your prices?",
    "Do you have this in stock?",
    "I'd like to place an order.",
    "Can I get a discount?",
    "Thank you for your help!",
    "When are you open?",
    "Do you deliver?",
    "I have a complaint.",
    "Please send me the catalog.",
    "How long does delivery take?",
    "I need to change my order.",
    "Is this available in different colors?",
    "Can you recommend something?",
    "I'll think about it and get back to you.",
  ]

  const businessReplies = [
    "Hello! Thank you for reaching out. How can we assist you today? 😊",
    "Our prices are very competitive. Let me send you our latest catalog.",
    "Yes, we have it in stock! Would you like to place an order?",
    "Great! I'll help you place that order right away.",
    "We have some special offers running. Let me share them with you!",
    "You're welcome! Let us know if you need anything else.",
    "We're open from 8 AM to 6 PM on weekdays, and 9 AM to 4 PM on Saturdays.",
    "Yes, we deliver within Kampala and surrounding areas.",
    "I'm sorry to hear that. Let me escalate this to my manager.",
    "I'll send you our full product catalog right away.",
    "Delivery typically takes 2-3 business days within Kampala.",
    "No problem! I'll update your order details.",
    "Let me check our available options and get back to you.",
    "Based on your needs, I recommend our premium package!",
    "Sure, take your time! Feel free to reach out anytime.",
  ]

  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i]
    const msgCount = 3 + Math.floor(Math.random() * 8)

    const conversation = await prisma.conversation.create({
      data: {
        customerId: customer.id,
        businessId,
        subject: `Conversation with ${customer.name}`,
        status: Math.random() > 0.3 ? "open" : "closed",
      },
    })

    for (let j = 0; j < msgCount; j++) {
      const isCustomer = j % 2 === 0
      const templateIndex = Math.floor(Math.random() * messageTemplates.length)

      await prisma.message.create({
        data: {
          content: isCustomer
            ? messageTemplates[templateIndex]
            : businessReplies[templateIndex],
          sender: isCustomer ? "customer" : "business",
          senderId: isCustomer ? undefined : owner.id,
          conversationId: conversation.id,
          businessId,
          createdAt: new Date(Date.now() - (msgCount - j) * 3600000 * (1 + Math.random())),
        },
      })
    }
  }
  console.log("  ✓ Conversations and messages created")

  // Create bookings
  for (let i = 0; i < 10; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)]
    const date = new Date()
    date.setDate(date.getDate() + Math.floor(Math.random() * 30) - 15)

    await prisma.booking.create({
      data: {
        service: services[Math.floor(Math.random() * services.length)],
        date,
        time: `${8 + Math.floor(Math.random() * 10)}:00`,
        status: ["pending", "confirmed", "completed", "cancelled"][Math.floor(Math.random() * 4)],
        notes: Math.random() > 0.5 ? "Please call to confirm" : null,
        customerId: customer.id,
        businessId,
        createdById: owner.id,
      },
    })
  }
  console.log("  ✓ 10 bookings created")

  // Create orders
  for (let i = 0; i < 10; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)]
    const items = orderItems[Math.floor(Math.random() * orderItems.length)]
    const amount = Math.round((50000 + Math.random() * 500000) / 1000) * 1000

    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

    await prisma.order.create({
      data: {
        orderNumber,
        items: JSON.stringify(items.map((name) => ({ name, quantity: 1 + Math.floor(Math.random() * 3), price: Math.round(amount / items.length) }))),
        amount,
        status: ["pending", "processing", "shipped", "delivered", "cancelled"][Math.floor(Math.random() * 5)],
        customerId: customer.id,
        businessId,
        createdById: owner.id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000),
      },
    })
  }
  console.log("  ✓ 10 orders created")

  // Create auto-reply rules
  for (const rule of autoReplies) {
    await prisma.automationRule.create({
      data: {
        keyword: rule.keyword,
        response: rule.response,
        active: true,
        businessId,
      },
    })
  }
  console.log("  ✓ Auto-reply rules created")

  console.log("\n✅ Seeding complete!")
  console.log("   Admin: admin@chatflow.com / admin123")
  console.log("   Demo:  demo@chatflow.com / demo123")
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
