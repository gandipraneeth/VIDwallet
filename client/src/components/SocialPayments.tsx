import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

// Types
export interface Contact {
  id: string;
  name: string;
  upiId: string;
  avatar: string;
  lastActivity?: Date;
  isFrequent?: boolean;
}

export interface PaymentRequest {
  id: string;
  from: Contact;
  to: Contact;
  amount: number;
  description: string;
  date: Date;
  status: "pending" | "completed" | "declined";
}

export interface GroupExpense {
  id: string;
  title: string;
  totalAmount: number;
  date: Date;
  participants: GroupParticipant[];
  createdBy: Contact;
  status: "open" | "settled";
}

export interface GroupParticipant {
  contact: Contact;
  amount: number;
  status: "pending" | "paid";
}

// Sample Data
const contactsData: Contact[] = [
  {
    id: "c1",
    name: "John Smith",
    upiId: "john@vididigi",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    isFrequent: true,
  },
  {
    id: "c2",
    name: "Sarah Johnson",
    upiId: "sarah@vididigi",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    isFrequent: true,
  },
  {
    id: "c3",
    name: "Alex Wong",
    upiId: "alex@vididigi",
    avatar: "https://randomuser.me/api/portraits/men/56.jpg",
    isFrequent: true,
  },
  {
    id: "c4",
    name: "Emily Davis",
    upiId: "emily@vididigi",
    avatar: "https://randomuser.me/api/portraits/women/33.jpg",
  },
  {
    id: "c5",
    name: "Michael Brown",
    upiId: "michael@vididigi",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
  },
  {
    id: "c6",
    name: "Jessica Lee",
    upiId: "jessica@vididigi",
    avatar: "https://randomuser.me/api/portraits/women/63.jpg",
  },
];

const currentUser: Contact = {
  id: "current",
  name: "Vikram Singh",
  upiId: "vikram@vididigi",
  avatar: "https://randomuser.me/api/portraits/men/1.jpg",
};

const paymentRequestsData: PaymentRequest[] = [
  {
    id: "p1",
    from: contactsData[0],
    to: currentUser,
    amount: 25.75,
    description: "Lunch bill",
    date: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    status: "pending",
  },
  {
    id: "p2",
    from: currentUser,
    to: contactsData[1],
    amount: 15.00,
    description: "Movie ticket",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    status: "completed",
  },
  {
    id: "p3",
    from: contactsData[2],
    to: currentUser,
    amount: 50.00,
    description: "Car ride",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    status: "pending",
  },
];

const groupExpensesData: GroupExpense[] = [
  {
    id: "g1",
    title: "Team Dinner",
    totalAmount: 178.50,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    createdBy: currentUser,
    status: "open",
    participants: [
      {
        contact: currentUser,
        amount: 44.63,
        status: "paid",
      },
      {
        contact: contactsData[0],
        amount: 44.63,
        status: "pending",
      },
      {
        contact: contactsData[1],
        amount: 44.62,
        status: "paid",
      },
      {
        contact: contactsData[2],
        amount: 44.62,
        status: "pending",
      },
    ],
  },
  {
    id: "g2",
    title: "Weekend Getaway",
    totalAmount: 420.00,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
    createdBy: contactsData[1],
    status: "settled",
    participants: [
      {
        contact: currentUser,
        amount: 140.00,
        status: "paid",
      },
      {
        contact: contactsData[1],
        amount: 140.00,
        status: "paid",
      },
      {
        contact: contactsData[2],
        amount: 140.00,
        status: "paid",
      },
    ],
  },
];

// Format date
const formatDate = (date: Date): string => {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  } else {
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }
};

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Get status color
const getStatusColor = (status: string): string => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "completed":
    case "paid":
    case "settled":
      return "bg-green-100 text-green-800 border-green-200";
    case "declined":
      return "bg-red-100 text-red-800 border-red-200";
    case "open":
      return "bg-blue-100 text-blue-800 border-blue-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

// Get initials from name
const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase();
};

// Contact Card Component
const ContactCard = ({ contact, onClick }: { contact: Contact; onClick: (contact: Contact) => void }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      onClick={() => onClick(contact)}
      className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all"
    >
      <div className="flex flex-col items-center">
        <Avatar className="w-16 h-16 mb-3">
          <AvatarImage src={contact.avatar} alt={contact.name} />
          <AvatarFallback>{getInitials(contact.name)}</AvatarFallback>
        </Avatar>
        <h3 className="font-medium text-center">{contact.name}</h3>
        <p className="text-xs text-gray-500 mt-1">{contact.upiId}</p>
        {contact.isFrequent && (
          <Badge variant="outline" className="mt-2 text-xs bg-blue-50 text-blue-700 border-blue-200">
            Frequent
          </Badge>
        )}
      </div>
    </motion.div>
  );
};

// Payment Request Component
const PaymentRequestItem = ({ 
  request, 
  onAction 
}: { 
  request: PaymentRequest; 
  onAction: (id: string, action: "accept" | "decline") => void 
}) => {
  const isIncoming = request.to.id === currentUser.id;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-lg border border-gray-100 overflow-hidden mb-3 last:mb-0"
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Avatar className="h-10 w-10 mr-3">
              <AvatarImage src={isIncoming ? request.from.avatar : request.to.avatar} alt="Contact" />
              <AvatarFallback>{isIncoming ? getInitials(request.from.name) : getInitials(request.to.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium">
                {isIncoming ? `Request from ${request.from.name}` : `Request to ${request.to.name}`}
              </h3>
              <p className="text-xs text-gray-500">{formatDate(request.date)}</p>
            </div>
          </div>
          <Badge variant="outline" className={getStatusColor(request.status)}>
            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm text-gray-700">{request.description}</p>
          <p className="font-bold text-lg">{formatCurrency(request.amount)}</p>
        </div>
        
        {isIncoming && request.status === "pending" && (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onAction(request.id, "decline")}
            >
              Decline
            </Button>
            <Button
              className="flex-1 bg-black hover:bg-gray-800"
              onClick={() => onAction(request.id, "accept")}
            >
              Pay Now
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Group Expense Component
const GroupExpenseItem = ({ 
  expense, 
  onAction 
}: { 
  expense: GroupExpense; 
  onAction: (id: string, action: "settle" | "remind") => void 
}) => {
  const [expanded, setExpanded] = useState(false);
  const isCreator = expense.createdBy.id === currentUser.id;
  const userParticipant = expense.participants.find(p => p.contact.id === currentUser.id);
  const paidParticipants = expense.participants.filter(p => p.status === "paid").length;
  const totalParticipants = expense.participants.length;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-lg border border-gray-100 overflow-hidden mb-4 last:mb-0"
    >
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 className="font-medium">{expense.title}</h3>
            <p className="text-xs text-gray-500">
              Created by {expense.createdBy.name} • {formatDate(expense.date)}
            </p>
          </div>
          <Badge variant="outline" className={getStatusColor(expense.status)}>
            {expense.status === "open" ? `${paidParticipants}/${totalParticipants} paid` : "Settled"}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm">
            <span className="text-gray-500">Total:</span> {formatCurrency(expense.totalAmount)}
          </p>
          <p className="text-sm">
            <span className="text-gray-500">Your share:</span> {formatCurrency(userParticipant?.amount || 0)}
          </p>
        </div>
        
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="text-xs"
          >
            {expanded ? "Hide Details" : "Show Details"} <i className={`ri-arrow-${expanded ? 'up' : 'down'}-s-line ml-1`}></i>
          </Button>
          
          {isCreator && expense.status === "open" ? (
            <Button
              size="sm"
              className="text-xs bg-black hover:bg-gray-800"
              onClick={() => onAction(expense.id, "remind")}
            >
              Send Reminders
            </Button>
          ) : (
            userParticipant?.status === "pending" && (
              <Button
                size="sm"
                className="text-xs bg-black hover:bg-gray-800"
                onClick={() => onAction(expense.id, "settle")}
              >
                Pay Your Share
              </Button>
            )
          )}
        </div>
        
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 pt-4 border-t"
            >
              <h4 className="text-sm font-medium mb-3">Participants</h4>
              <div className="space-y-3">
                {expense.participants.map((participant, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-2">
                        <AvatarImage src={participant.contact.avatar} alt={participant.contact.name} />
                        <AvatarFallback>{getInitials(participant.contact.name)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{participant.contact.name}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm font-medium mr-2">{formatCurrency(participant.amount)}</span>
                      <Badge variant="outline" className={`text-xs ${getStatusColor(participant.status)}`}>
                        {participant.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Send Money Dialog Component
const SendMoneyDialog = ({ 
  contact,
  onSend,
  onClose,
}: { 
  contact: Contact | null;
  onSend: (amount: number, description: string) => void;
  onClose: () => void;
}) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [open, setOpen] = useState(!!contact);
  
  const handleSend = () => {
    const numAmount = parseFloat(amount);
    if (numAmount > 0 && description) {
      onSend(numAmount, description);
      setOpen(false);
      onClose();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      setOpen(newOpen);
      if (!newOpen) onClose();
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send Money</DialogTitle>
          <DialogDescription>
            Transfer funds to {contact?.name}
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 flex flex-col items-center">
          <Avatar className="h-16 w-16 mb-3">
            <AvatarImage src={contact?.avatar} alt={contact?.name} />
            <AvatarFallback>{contact ? getInitials(contact.name) : ""}</AvatarFallback>
          </Avatar>
          <h3 className="font-medium text-lg">{contact?.name}</h3>
          <p className="text-sm text-gray-500 mt-1">{contact?.upiId}</p>
          
          <div className="w-full mt-6 space-y-4">
            <div>
              <label htmlFor="amount" className="text-sm font-medium block mb-1">Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  className="pl-8"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="description" className="text-sm font-medium block mb-1">Description</label>
              <Input
                id="description"
                placeholder="What's it for?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => {
            setOpen(false);
            onClose();
          }}>
            Cancel
          </Button>
          <Button className="bg-black hover:bg-gray-800" onClick={handleSend}>
            Send Money
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// QR Code Dialog Component
const QrCodeDialog = ({ 
  onClose, 
  isOpen 
}: { 
  onClose: () => void; 
  isOpen: boolean 
}) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  
  return (
    <Dialog open={isOpen} onOpenChange={(newOpen) => {
      if (!newOpen) onClose();
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Receive Payment</DialogTitle>
          <DialogDescription>
            Share this QR code to receive payment
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 flex flex-col items-center">
          <div className="bg-gray-100 h-48 w-48 rounded-lg flex items-center justify-center mb-4">
            <i className="ri-qr-code-line text-6xl text-gray-400"></i>
          </div>
          
          <p className="text-center text-sm text-gray-500 mb-4">
            Scan this QR code to pay {currentUser.name} ({currentUser.upiId})
          </p>
          
          <div className="w-full space-y-4">
            <div>
              <label htmlFor="qr-amount" className="text-sm font-medium block mb-1">Amount (optional)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <Input
                  id="qr-amount"
                  type="number"
                  placeholder="0.00"
                  className="pl-8"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="qr-description" className="text-sm font-medium block mb-1">Description (optional)</label>
              <Input
                id="qr-description"
                placeholder="What's it for?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => {
            setAmount("");
            setDescription("");
            onClose();
          }}>
            Cancel
          </Button>
          <Button className="bg-black hover:bg-gray-800">
            Update QR Code
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Social Payments Component
export default function SocialPayments() {
  const [contacts] = useState<Contact[]>(contactsData);
  const [paymentRequests] = useState<PaymentRequest[]>(paymentRequestsData);
  const [groupExpenses] = useState<GroupExpense[]>(groupExpensesData);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);
  
  const { toast } = useToast();
  
  // Contact click handler
  const handleContactClick = (contact: Contact) => {
    setSelectedContact(contact);
  };
  
  // Money send handler
  const handleSendMoney = (amount: number, description: string) => {
    toast({
      title: "Payment Sent",
      description: `You sent ${formatCurrency(amount)} to ${selectedContact?.name}`,
    });
  };
  
  // Payment request action handler
  const handlePaymentRequestAction = (id: string, action: "accept" | "decline") => {
    const request = paymentRequests.find(r => r.id === id);
    if (request) {
      toast({
        title: action === "accept" ? "Payment Sent" : "Request Declined",
        description: action === "accept" 
          ? `You paid ${formatCurrency(request.amount)} to ${request.from.name}` 
          : `You declined the request from ${request.from.name}`,
      });
    }
  };
  
  // Group expense action handler
  const handleGroupExpenseAction = (id: string, action: "settle" | "remind") => {
    const expense = groupExpenses.find(e => e.id === id);
    if (expense) {
      toast({
        title: action === "settle" ? "Payment Sent" : "Reminders Sent",
        description: action === "settle" 
          ? `You paid your share of ${formatCurrency(expense.participants.find(p => p.contact.id === currentUser.id)?.amount || 0)}` 
          : `Reminders sent to all unpaid participants`,
      });
    }
  };
  
  // Create group expense handler
  const handleCreateGroupExpense = () => {
    toast({
      title: "Create Group Expense",
      description: "Group expense creation form would be shown here",
    });
  };
  
  return (
    <div className="max-w-2xl mx-auto">
      <SendMoneyDialog 
        contact={selectedContact} 
        onSend={handleSendMoney}
        onClose={() => setSelectedContact(null)}
      />
      
      <QrCodeDialog 
        isOpen={showQRCode}
        onClose={() => setShowQRCode(false)}
      />
      
      <Tabs defaultValue="send" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 bg-gray-100 rounded-lg h-auto">
          <TabsTrigger value="send" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <i className="ri-send-plane-line mr-1.5"></i>Send
          </TabsTrigger>
          <TabsTrigger value="request" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <i className="ri-money-dollar-circle-line mr-1.5"></i>Request
          </TabsTrigger>
          <TabsTrigger value="receive" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <i className="ri-qr-code-line mr-1.5"></i>Receive
          </TabsTrigger>
          <TabsTrigger value="groups" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <i className="ri-group-line mr-1.5"></i>Groups
          </TabsTrigger>
        </TabsList>
        
        {/* Send Money Tab */}
        <TabsContent value="send" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Send Money</CardTitle>
              <CardDescription>Transfer funds to friends and contacts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center mb-4">
                <Input 
                  placeholder="Search contacts..." 
                  className="mr-2"
                />
                <Button variant="outline" className="flex-shrink-0">
                  <i className="ri-user-add-line mr-1.5"></i>
                  Add New
                </Button>
              </div>
              
              <h3 className="text-sm font-medium mb-3">Frequent Contacts</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                {contacts.filter(c => c.isFrequent).map(contact => (
                  <ContactCard 
                    key={contact.id} 
                    contact={contact} 
                    onClick={handleContactClick}
                  />
                ))}
              </div>
              
              <h3 className="text-sm font-medium mb-3">All Contacts</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {contacts.filter(c => !c.isFrequent).map(contact => (
                  <ContactCard 
                    key={contact.id} 
                    contact={contact} 
                    onClick={handleContactClick}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Request Money Tab */}
        <TabsContent value="request" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Payment Requests</CardTitle>
              <CardDescription>View and manage payment requests</CardDescription>
            </CardHeader>
            <CardContent>
              {paymentRequests.length > 0 ? (
                <div className="space-y-1">
                  {paymentRequests.map(request => (
                    <PaymentRequestItem 
                      key={request.id} 
                      request={request}
                      onAction={handlePaymentRequestAction}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i className="ri-file-list-3-line text-3xl text-gray-400"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">No payment requests</h3>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    You don't have any pending payment requests at the moment.
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-end border-t pt-4">
              <Button className="bg-black hover:bg-gray-800">
                <i className="ri-add-line mr-1.5"></i>
                New Request
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Receive Money Tab */}
        <TabsContent value="receive" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Receive Money</CardTitle>
              <CardDescription>Generate a QR code to receive payments</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center py-8">
              <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mb-4">
                <i className="ri-qr-code-line text-3xl text-white"></i>
              </div>
              <h3 className="text-lg font-medium mb-1">Show your QR code</h3>
              <p className="text-gray-500 text-center max-w-xs mb-6">
                Let others scan your QR code to send you money instantly
              </p>
              <Button 
                className="bg-black hover:bg-gray-800"
                onClick={() => setShowQRCode(true)}
              >
                Generate QR Code
              </Button>
            </CardContent>
          </Card>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="mt-4"
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Share Payment Link</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center">
                  <Input 
                    readOnly
                    value="https://vidwallet.com/pay/vikram@vididigi"
                    className="mr-2 bg-gray-50"
                  />
                  <Button variant="outline" className="flex-shrink-0">
                    <i className="ri-file-copy-line"></i>
                  </Button>
                </div>
                <div className="flex justify-center mt-4 space-x-4">
                  <Button variant="outline" size="sm" className="text-xs">
                    <i className="ri-whatsapp-line mr-1.5 text-green-600"></i>
                    WhatsApp
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs">
                    <i className="ri-message-3-line mr-1.5 text-blue-600"></i>
                    Message
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs">
                    <i className="ri-mail-line mr-1.5 text-red-600"></i>
                    Email
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
        
        {/* Group Expenses Tab */}
        <TabsContent value="groups" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Group Expenses</CardTitle>
                  <CardDescription>Split bills and track group expenses</CardDescription>
                </div>
                <Button 
                  className="bg-black hover:bg-gray-800"
                  onClick={handleCreateGroupExpense}
                >
                  <i className="ri-add-line mr-1.5"></i>
                  New Group
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {groupExpenses.length > 0 ? (
                <div className="space-y-1">
                  {groupExpenses.map(expense => (
                    <GroupExpenseItem 
                      key={expense.id} 
                      expense={expense}
                      onAction={handleGroupExpenseAction}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i className="ri-group-line text-3xl text-gray-400"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">No group expenses</h3>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    You haven't created or joined any group expenses yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="mt-4"
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Split Bills Easily</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-bill-line text-blue-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Quick Split</h4>
                    <p className="text-sm text-gray-600">Divide the bill equally among everyone in your group.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-funds-box-line text-blue-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Custom Split</h4>
                    <p className="text-sm text-gray-600">Allocate different amounts to each person in your group.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-camera-line text-blue-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Scan & Split</h4>
                    <p className="text-sm text-gray-600">Take a photo of your receipt and automatically split the items.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}