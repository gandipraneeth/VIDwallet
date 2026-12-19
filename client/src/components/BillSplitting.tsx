import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HapticButton } from "./HapticButton";

interface Contact {
  id: number;
  name: string;
  avatar: string;
  upiId: string;
}

interface SplitItem {
  contactId: number;
  amount: number;
  isPaid: boolean;
}

type SplitStep = 'amount' | 'contacts' | 'method' | 'review';
type SplitMethod = 'equal' | 'custom';

export function BillSplitting() {
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [splitItems, setSplitItems] = useState<SplitItem[]>([]);
  const [step, setStep] = useState<SplitStep>('amount');
  
  // Mock contacts - in a real app would come from API
  const contacts: Contact[] = [
    { id: 1, name: "Michael Johnson", avatar: "https://randomuser.me/api/portraits/men/32.jpg", upiId: "michael@vididigi" },
    { id: 2, name: "Sarah Williams", avatar: "https://randomuser.me/api/portraits/women/44.jpg", upiId: "sarah@vididigi" },
    { id: 3, name: "David Thompson", avatar: "https://randomuser.me/api/portraits/men/67.jpg", upiId: "david@vididigi" },
  ];
  
  const handleAmountSubmit = () => {
    if (totalAmount) {
      setStep('contacts');
    }
  };
  
  const toggleContact = (contact: Contact) => {
    if (selectedContacts.find(c => c.id === contact.id)) {
      setSelectedContacts(selectedContacts.filter(c => c.id !== contact.id));
    } else {
      setSelectedContacts([...selectedContacts, contact]);
    }
  };
  
  const handleContactsSubmit = () => {
    if (selectedContacts.length > 0) {
      setStep('method');
    }
  };
  
  const handleMethodSubmit = () => {
    // Initialize split items based on method
    if (splitMethod === 'equal' && typeof totalAmount === 'number') {
      const perPersonAmount = totalAmount / (selectedContacts.length + 1); // +1 for self
      setSplitItems(
        selectedContacts.map(contact => ({
          contactId: contact.id,
          amount: Number(perPersonAmount.toFixed(2)),
          isPaid: false
        }))
      );
    } else {
      // For custom, start with equal and let user adjust
      const perPersonAmount = typeof totalAmount === 'number' 
        ? totalAmount / (selectedContacts.length + 1)
        : 0;
      
      setSplitItems(
        selectedContacts.map(contact => ({
          contactId: contact.id,
          amount: Number(perPersonAmount.toFixed(2)),
          isPaid: false
        }))
      );
    }
    
    setStep('review');
  };
  
  const updateSplitItemAmount = (contactId: number, amount: number) => {
    setSplitItems(splitItems.map(item => 
      item.contactId === contactId ? { ...item, amount } : item
    ));
  };
  
  const sendSplitRequests = () => {
    // In a real app, would call API to send payment requests
    alert('Split requests sent successfully!');
    // Reset form
    setTotalAmount('');
    setSelectedContacts([]);
    setSplitMethod('equal');
    setSplitItems([]);
    setStep('amount');
  };
  
  const calculateYourShare = () => {
    if (typeof totalAmount !== 'number') return 0;
    const splitTotal = splitItems.reduce((sum, item) => sum + item.amount, 0);
    return Math.max(0, totalAmount - splitTotal);
  };
  
  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4">Split a Bill</h2>
      
      <AnimatePresence mode="wait">
        {step === 'amount' && (
          <motion.div
            key="amount-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 border border-gray-100">
              <label className="block text-sm font-medium mb-1">
                Total Bill Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">$</span>
                <input
                  type="number"
                  value={totalAmount}
                  onChange={e => setTotalAmount(e.target.value ? Number(e.target.value) : '')}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            
            <HapticButton
              onClick={handleAmountSubmit}
              disabled={!totalAmount}
              className={`w-full py-3 rounded-lg ${
                totalAmount ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
              }`}
            >
              Continue
            </HapticButton>
          </motion.div>
        )}
        
        {step === 'contacts' && (
          <motion.div
            key="contacts-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 border border-gray-100">
              <h3 className="font-medium mb-3">Select People to Split With</h3>
              
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {contacts.map(contact => (
                  <motion.div
                    key={contact.id}
                    onClick={() => toggleContact(contact)}
                    className={`flex items-center p-2 rounded-lg cursor-pointer ${
                      selectedContacts.find(c => c.id === contact.id)
                        ? 'bg-primary-50 border border-primary-200'
                        : 'hover:bg-gray-50'
                    }`}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden mr-3">
                      <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-sm text-gray-500">{contact.upiId}</p>
                    </div>
                    {selectedContacts.find(c => c.id === contact.id) && (
                      <div className="ml-auto w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center">
                        <i className="ri-check-line text-white text-sm"></i>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <HapticButton
                onClick={() => setStep('amount')}
                className="flex-1 py-3 rounded-lg border border-gray-300"
                intensity="light"
              >
                Back
              </HapticButton>
              <HapticButton
                onClick={handleContactsSubmit}
                disabled={selectedContacts.length === 0}
                className={`flex-1 py-3 rounded-lg ${
                  selectedContacts.length > 0 
                    ? 'bg-primary-500 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }`}
                intensity="light"
              >
                Continue ({selectedContacts.length} selected)
              </HapticButton>
            </div>
          </motion.div>
        )}
        
        {step === 'method' && (
          <motion.div
            key="method-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 border border-gray-100">
              <h3 className="font-medium mb-3">How do you want to split?</h3>
              
              <div className="space-y-3">
                <motion.div
                  onClick={() => setSplitMethod('equal')}
                  className={`p-3 rounded-lg border cursor-pointer ${
                    splitMethod === 'equal' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded-full border-2 mr-2 ${
                      splitMethod === 'equal' ? 'border-primary-500' : 'border-gray-300'
                    }`}>
                      {splitMethod === 'equal' && (
                        <div className="w-3 h-3 rounded-full bg-primary-500 m-[2px]"></div>
                      )}
                    </div>
                    <span className="font-medium">Split Equally</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 ml-7">
                    Everyone pays the same amount
                  </p>
                </motion.div>
                
                <motion.div
                  onClick={() => setSplitMethod('custom')}
                  className={`p-3 rounded-lg border cursor-pointer ${
                    splitMethod === 'custom' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded-full border-2 mr-2 ${
                      splitMethod === 'custom' ? 'border-primary-500' : 'border-gray-300'
                    }`}>
                      {splitMethod === 'custom' && (
                        <div className="w-3 h-3 rounded-full bg-primary-500 m-[2px]"></div>
                      )}
                    </div>
                    <span className="font-medium">Split Custom Amounts</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 ml-7">
                    Specify how much each person pays
                  </p>
                </motion.div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <HapticButton
                onClick={() => setStep('contacts')}
                className="flex-1 py-3 rounded-lg border border-gray-300"
                intensity="light"
              >
                Back
              </HapticButton>
              <HapticButton
                onClick={handleMethodSubmit}
                className="flex-1 py-3 rounded-lg bg-primary-500 text-white"
                intensity="light"
              >
                Continue
              </HapticButton>
            </div>
          </motion.div>
        )}
        
        {step === 'review' && (
          <motion.div
            key="review-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 border border-gray-100">
              <h3 className="font-medium mb-3">Review and Send Requests</h3>
              
              <div className="border-b pb-2 mb-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Bill</span>
                  <span className="font-medium">${typeof totalAmount === 'number' ? totalAmount.toFixed(2) : '0.00'}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-gray-600">Your Share</span>
                  <span className="font-medium">
                    ${calculateYourShare().toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {splitItems.map(item => {
                  const contact = selectedContacts.find(c => c.id === item.contactId);
                  if (!contact) return null;
                  
                  return (
                    <div key={contact.id} className="flex items-center">
                      <div className="w-8 h-8 rounded-full overflow-hidden mr-2">
                        <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{contact.name}</p>
                      </div>
                      {splitMethod === 'custom' ? (
                        <input
                          type="number"
                          value={item.amount}
                          onChange={e => updateSplitItemAmount(contact.id, Number(e.target.value))}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-right"
                          step="0.01"
                          min="0"
                        />
                      ) : (
                        <span className="font-medium">${item.amount.toFixed(2)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <HapticButton
                onClick={() => setStep('method')}
                className="flex-1 py-3 rounded-lg border border-gray-300"
                intensity="light"
              >
                Back
              </HapticButton>
              <HapticButton
                onClick={sendSplitRequests}
                className="flex-1 py-3 rounded-lg bg-primary-500 text-white"
                intensity="medium"
              >
                Send Requests
              </HapticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}