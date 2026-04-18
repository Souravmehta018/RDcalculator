import React, { useState } from 'react';
import { Calculator, RotateCcw, Receipt, ArrowRight, IndianRupee } from 'lucide-react';

// Moved MaterialInput OUTSIDE the App component so it doesn't unmount and lose focus on every keystroke
const MaterialInput = ({ label, value, onChange, prefix, suffix, placeholder }) => (
  <div className="relative mt-2 mb-6">
    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
      <span className="text-gray-500 sm:text-sm">{prefix}</span>
    </div>
    <input
      type="number"
      value={value}
      onChange={onChange}
      className={`block w-full rounded-md border-0 py-3.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-base sm:leading-6 transition-all bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0 ${
        prefix ? 'pl-8' : 'pl-4'
      } ${suffix ? 'pr-8' : 'pr-4'}`}
      placeholder={placeholder}
    />
    {suffix && (
      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
        <span className="text-gray-500 sm:text-sm font-medium">{suffix}</span>
      </div>
    )}
    <label className="absolute -top-2.5 left-2 inline-block bg-white px-1 text-sm font-medium text-indigo-600 transition-all">
      {label}
    </label>
  </div>
);

export default function App() {
  const [invoiceTotal, setInvoiceTotal] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [actualDiscount, setActualDiscount] = useState('');

  // Derived state for calculations
  const total = parseFloat(invoiceTotal);
  const appDisc = parseFloat(appliedDiscount) / 100;
  const tax = parseFloat(taxRate) / 100;
  const actDisc = parseFloat(actualDiscount) / 100;

  let baseAmount = 0;
  let correctTotal = 0;
  let overhead = 0;
  let isValid = false;

  // Perform calculation if all inputs are valid numbers
  if (!isNaN(total) && !isNaN(appDisc) && !isNaN(tax) && !isNaN(actDisc) && total > 0) {
    isValid = true;
    
    // 1. Reverse-calculate the original base amount before any discounts or taxes
    // Formula: Incorrect_Total = Base * (1 - Incorrect_Discount) * (1 + Tax)
    // Therefore: Base = Incorrect_Total / ((1 - Incorrect_Discount) * (1 + Tax))
    baseAmount = total / ((1 - appDisc) * (1 + tax));
    
    // 2. Apply the correct discount and then the tax
    // Formula: Correct_Total = Base * (1 - Correct_Discount) * (1 + Tax)
    correctTotal = baseAmount * (1 - actDisc) * (1 + tax);

    // 3. Add the exact final amount needed to pay (Difference)
    overhead = total - correctTotal;
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const handleReset = () => {
    setInvoiceTotal('');
    setAppliedDiscount('');
    setTaxRate('');
    setActualDiscount('');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-indigo-100">
      {/* App Bar */}
      <header className="bg-indigo-600 text-white shadow-md sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator size={24} className="text-indigo-100" />
            <h1 className="text-xl font-semibold tracking-wide">Invoice Corrector</h1>
          </div>
          <button 
            onClick={handleReset}
            className="p-2 rounded-full hover:bg-indigo-500 transition-colors active:bg-indigo-700"
            aria-label="Reset fields"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-24 space-y-6">
        
        {/* Input Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mt-2">
          <h2 className="text-lg font-medium text-gray-800 mb-5 flex items-center gap-2">
            <Receipt size={20} className="text-indigo-500"/>
            Invoice Details
          </h2>

          <MaterialInput
            label="Incorrect Invoice Total"
            value={invoiceTotal}
            onChange={(e) => setInvoiceTotal(e.target.value)}
            prefix="₹"
            placeholder="100000"
          />

          <div className="grid grid-cols-2 gap-4">
            <MaterialInput
              label="Applied Discount"
              value={appliedDiscount}
              onChange={(e) => setAppliedDiscount(e.target.value)}
              suffix="%"
              placeholder="7"
            />
            <MaterialInput
              label="Tax Added (GST)"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              suffix="%"
              placeholder="5"
            />
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm"><ArrowRight size={16}/></span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          <MaterialInput
            label="Actual Agreed Discount"
            value={actualDiscount}
            onChange={(e) => setActualDiscount(e.target.value)}
            suffix="%"
            placeholder="10"
          />
        </div>

        {/* Results Card */}
        <div className={`rounded-xl shadow-lg border transition-all duration-300 overflow-hidden ${isValid ? 'bg-indigo-600 border-indigo-700' : 'bg-gray-200 border-gray-300 opacity-70'}`}>
          <div className="p-5 text-white">
            <h2 className={`text-sm font-medium mb-1 uppercase tracking-wider ${isValid ? 'text-indigo-200' : 'text-gray-500'}`}>
              Correct Value of Invoice
            </h2>
            <div className={`text-4xl font-bold mb-6 flex items-center ${isValid ? 'text-white' : 'text-gray-400'}`}>
              {isValid ? formatCurrency(correctTotal) : '₹ 0.00'}
            </div>

            <div className={`space-y-3 pt-4 border-t ${isValid ? 'border-indigo-500/50' : 'border-gray-300'}`}>
              <div className="flex justify-between items-center">
                <span className={`text-sm ${isValid ? 'text-indigo-100' : 'text-gray-500'}`}>Original Base Amount:</span>
                <span className={`font-medium ${isValid ? 'text-white' : 'text-gray-400'}`}>
                  {isValid ? formatCurrency(baseAmount) : '₹ 0.00'}
                </span>
              </div>
              
              <div className="flex justify-between items-center bg-white/10 p-3 rounded-lg">
                <span className={`text-sm font-medium ${isValid ? 'text-indigo-50' : 'text-gray-500'}`}>Overhead Discount to Receive:</span>
                <span className={`font-bold text-lg ${isValid ? 'text-green-300' : 'text-gray-400'}`}>
                  {isValid ? formatCurrency(overhead) : '₹ 0.00'}
                </span>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
