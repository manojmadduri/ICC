import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Plus, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, TextRun, Header, ImageRun } from "docx";
import { supabase } from "@/integrations/supabase/client";
import { LocationCapture } from "@/components/geolocation/LocationCapture";
import { Combobox } from "@/components/ui/combobox";
import { getUniqueCardModels, getRMOptionsForModel, getCardClassOptions } from "@/data/cardSpecs";
import { useAuth } from "@/contexts/AuthContext";
import { checkAccess, addRegionFilter } from "@/lib/access";

export const NewSalesVisitForm: React.FC = () => {
  // Add more comprehensive defensive checks
  console.log('NewSalesVisitForm - React available:', !!React);
  console.log('NewSalesVisitForm - useState available:', !!useState);
  console.log('NewSalesVisitForm - useEffect available:', !!useEffect);
  console.log('NewSalesVisitForm - useMemo available:', !!useMemo);
  
  if (!React || !useState || !useEffect || !useMemo) {
    console.error('React hooks are not available', {
      React: !!React,
      useState: !!useState,
      useEffect: !!useEffect,
      useMemo: !!useMemo
    });
    return (
      <div style={{ padding: '20px', color: 'red', border: '1px solid red' }}>
        <h3>Error: React hooks not available</h3>
        <p>React: {React ? 'Available' : 'Not available'}</p>
        <p>useState: {useState ? 'Available' : 'Not available'}</p>
        <p>useEffect: {useEffect ? 'Available' : 'Not available'}</p>
        <p>useMemo: {useMemo ? 'Available' : 'Not available'}</p>
      </div>
    );
  }

  let toast;
  try {
    const toastHook = useToast();
    toast = toastHook.toast;
  } catch (error) {
    console.error('useToast hook failed:', error);
    return <div>Error loading toast functionality</div>;
  }
  const [exportFormat, setExportFormat] = useState<string>("");
  const [bulkPricingTiers, setBulkPricingTiers] = useState([
    { minQty: "", maxQty: "", pricePerUnit: "" }
  ]);
  const [additionalProducts, setAdditionalProducts] = useState([
    { sku: "", productName: "", quantity: "", unit: "Tons" }
  ]);
  const [locationData, setLocationData] = useState<{
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
    timestamp: Date | null;
  }>({
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null,
  });

  const { user, userProfile } = useAuth();
  const access = checkAccess(user);
  const { isRegional, region: userRegion } = access;
  const canEditBranch = access.isManagement;


  const [formData, setFormData] = useState({
    country: '',
    state: '',
    city: '',
    postalCode: '',
    selectedCustomerNumber: '',
    selectedCustomerName: '',
    selectedCardModel: '',
    selectedCardClass: '',
    selectedRMProcessed: '',
    selectedCurrentSupplier: '',
    // New CCR fields
    setPurFrmJan: '',
    cardDueNextSixMonths: '',
    yarnIPI: '',
    nrePercent: '', // Expected NRE
    neps: '', // Expected NEPS
    shortfallReason: '',
    tonProcss100: '',
    tonnagePrcss10: '',
    prodRate: '',
    region: '',
    // New customer fields
    newCustomerName: '',
    newCustomerAddress: '',
    newCustomerContact: '',
    newCustomerPhone: '',
    newCustomerEmail: '',
    customerAddress: '',
    // New Card Details fields
    noOfCards: '',
    extraCardDetail1: '',
    extraCardDetail2: '',
    extraCardDetail3: '',
    // New Current Reclothing Status fields
    selectedCardModelReclothing: '',
    noOfSets: '',
    extraDetail1: '',
    extraDetail2: '',
    // Other supplier field
    otherSupplier: '',
    // Card Performance Report fields
    cardDetails: '',
    existingNRE: '',
    existingNEPS: '',
    // Expected Sales Value field
    expectedSalesValue: ''
  });

  // State for dynamic extra card details
  const [extraCardDetailsCount, setExtraCardDetailsCount] = useState(1);

  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [customerList, setCustomerList] = useState<any[]>([]);
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Mill Visit Report Excel data structure - moved above where it's used
  const millVisitData = useMemo(() => {
    const data = [
      { LAST_VISIT_DATE: "28-11-2024", Region: "AHMEDABAD BRANCH", Sales_person: "Suresh K R", Customer_number: "21808", CUSTOMER_NAME: "SAMOSARAN YARNS PVT. LTD. (SSY)", Current_Supplier: "LCC", Card_Model: "LC 300 A V4", RM_Prccsd: "Synthetic Medium", card_class: "C3", Current_Crd_Nos: "8", Set_Pur_frm_Jan: "4", Card_due_next_six_months: "2", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" },
      { LAST_VISIT_DATE: "28-11-2024", Region: "AHMEDABAD BRANCH", Sales_person: "Suresh K R", Customer_number: "21808", CUSTOMER_NAME: "SAMOSARAN YARNS PVT. LTD. (SSY)", Current_Supplier: "LCC", Card_Model: "LC 361", RM_Prccsd: "Synthetic Medium", card_class: "C3", Current_Crd_Nos: "2", Set_Pur_frm_Jan: "0", Card_due_next_six_months: "0", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" },
      { LAST_VISIT_DATE: "19-11-2024", Region: "LUDHIANA BRANCH", Sales_person: "BHARDWAJ RAVINDER KUMAR B", Customer_number: "1300", CUSTOMER_NAME: "SUTLEJ TEXTILES AND INDUSTRIES LTD.( Unit: Chenab Textile Mills )", Current_Supplier: "LCC", Card_Model: "LC 300 A V3", RM_Prccsd: "Cotton Medium", card_class: "C2", Current_Crd_Nos: "80", Set_Pur_frm_Jan: "2", Card_due_next_six_months: "4", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" },
      { LAST_VISIT_DATE: "19-11-2024", Region: "LUDHIANA BRANCH", Sales_person: "BHARDWAJ RAVINDER KUMAR B", Customer_number: "1300", CUSTOMER_NAME: "SUTLEJ TEXTILES AND INDUSTRIES LTD.( Unit: Chenab Textile Mills )", Current_Supplier: "LCC", Card_Model: "LC 300 A V3", RM_Prccsd: "Synthetic Medium", card_class: "C2", Current_Crd_Nos: "72", Set_Pur_frm_Jan: "10", Card_due_next_six_months: "2", Yarn_IPI: "42 (20s)", "NRE%": "N.C", NEPS: "BELOW 2", Shortfall_Reason: "", Ton_Procss100: "200", Tonnage_Prcss10: "", Prod_Rate: "40" },
      { LAST_VISIT_DATE: "15-11-2024", Region: "LUDHIANA BRANCH", Sales_person: "BHARDWAJ RAVINDER KUMAR B", Customer_number: "22568", CUSTOMER_NAME: "GARG ACRYLICS LTD", Current_Supplier: "LCC", Card_Model: "LC 333", RM_Prccsd: "Cotton Medium", card_class: "C3", Current_Crd_Nos: "14", Set_Pur_frm_Jan: "2", Card_due_next_six_months: "1", Yarn_IPI: "66(30CH)", "NRE%": "72", NEPS: "84", Shortfall_Reason: "", Ton_Procss100: "600", Tonnage_Prcss10: "40", Prod_Rate: "50" },
      { LAST_VISIT_DATE: "14-11-2024", Region: "LUDHIANA BRANCH", Sales_person: "BHARDWAJ RAVINDER KUMAR B", Customer_number: "12140", CUSTOMER_NAME: "AARTI INTERNATIONAL LIMITED (TEXTILE UNIT)", Current_Supplier: "TCC", Card_Model: "TRUTZSCHLER TC 05", RM_Prccsd: "Cotton Medium", card_class: "C3", Current_Crd_Nos: "29", Set_Pur_frm_Jan: "4", Card_due_next_six_months: "2", Yarn_IPI: "64", "NRE%": "68", NEPS: "81", Shortfall_Reason: "", Ton_Procss100: "400", Tonnage_Prcss10: "50", Prod_Rate: "45" },
      { LAST_VISIT_DATE: "12-11-2024", Region: "LUDHIANA BRANCH", Sales_person: "BHARDWAJ RAVINDER KUMAR B", Customer_number: "81467", CUSTOMER_NAME: "COLORON YARNS PRIVATE LIMITED", Current_Supplier: "LCC", Card_Model: "LC 333", RM_Prccsd: "Synthetic Medium", card_class: "C3", Current_Crd_Nos: "5", Set_Pur_frm_Jan: "1", Card_due_next_six_months: "1", Yarn_IPI: "66(20s)", "NRE%": "N.C", NEPS: "BELOW-4", Shortfall_Reason: "", Ton_Procss100: "300", Tonnage_Prcss10: "10", Prod_Rate: "45" },
      { LAST_VISIT_DATE: "21-09-2024", Region: "MUMBAI BRANCH", Sales_person: "Pratik Patil", Customer_number: "22388", CUSTOMER_NAME: "SHREE SIDDHIVINAYAK COTSPIN PVT. LTD", Current_Supplier: "ICC", Card_Model: "LC 300 A V3", RM_Prccsd: "Cotton Medium", card_class: "C2", Current_Crd_Nos: "9", Set_Pur_frm_Jan: "1", Card_due_next_six_months: "1", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" },
      { LAST_VISIT_DATE: "29-08-2024", Region: "COIMBATORE BRANCH", Sales_person: "S RAJKUMAR", Customer_number: "3228", CUSTOMER_NAME: "NSP KNITTING MILLS (SPG DIVISION)", Current_Supplier: "LCC", Card_Model: "LC 300 A V3", RM_Prccsd: "Cotton Medium", card_class: "C2", Current_Crd_Nos: "13", Set_Pur_frm_Jan: "2", Card_due_next_six_months: "2", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" },
      { LAST_VISIT_DATE: "23-08-2024", Region: "AHMEDABAD BRANCH", Sales_person: "Sanjay Rai", Customer_number: "2407", CUSTOMER_NAME: "RELIANCE INDS.LTD.(TEX.DIVN.)AHMEDABAD", Current_Supplier: "ICC", Card_Model: "LC 300 A V4", RM_Prccsd: "Synthetic Medium", card_class: "C2", Current_Crd_Nos: "5", Set_Pur_frm_Jan: "2", Card_due_next_six_months: "2", Yarn_IPI: "", "NRE%": "", NEPS: "", Shortfall_Reason: "", Ton_Procss100: "", Tonnage_Prcss10: "", Prod_Rate: "" }
    ];
    
    return data;
  }, []);

  // Load customers from database with real-time updates
  const loadCustomers = async () => {
    try {
      let query = supabase
        .from('customers')
        .select('customer_number, customer_name, address, region, branch_name, region_code, contact_person, phone, email, city, postal_code, state, country')
        .order('customer_name');
      const { role, region } = checkAccess(user);
      query = addRegionFilter('customers', query, { role, region });
      const { data, error } = await query.range(0, 9999);
      
      if (error) throw error;
      
      // Transform database customers with full address details
      const dbCustomers = ((data as any[]) || []).map((customer: any) => ({
        number: customer.customer_number,
        name: customer.customer_name,
        address: customer.address || '',
        region: (customer.region_code || customer.region || customer.branch_name || ''),
        contact_person: customer.contact_person || '',
        phone: customer.phone || '',
        email: customer.email || '',
        city: customer.city || '',
        postal_code: customer.postal_code || '',
        state: customer.state || '',
        country: customer.country || 'INDIA'
      }));

      setCustomerList(dbCustomers);
    } catch (error) {
      console.error('Error loading customers:', error);
      toast({
        title: "Loading Error",
        description: "Failed to load customer data",
        variant: "destructive",
      });
      setCustomerList([]);
    }
  };

  // Regions list visible to all users
  const ALL_REGIONS = [
    'SEA BRANCH',
    'TURKEY BRANCH',
    'PANIPAT BRANCH',
    'MUMBAI BRANCH',
    'MADURAI BRANCH',
    'LUDHIANA BRANCH',
    'GUNTUR BRANCH',
    'AHMEDABAD BRANCH',
    'COIMBATORE BRANCH',
    'KOLHAPUR BRANCH',
  ];

  const [availableBranches, setAvailableBranches] = useState<string[]>(ALL_REGIONS);
  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('region, branch_name')
        .range(0, 9999);
      
      if (error) throw error;
      
      const uniqueBranches = Array.from(
        new Set(
          (data ?? [])
            .map((item: any) => ((item.region || item.branch_name || '').trim()))
            .filter(Boolean)
        )
      );

      const merged = Array.from(new Set([...ALL_REGIONS, ...uniqueBranches]))
        .sort((a, b) => a.localeCompare(b));
      setAvailableBranches(merged);
    } catch (error) {
      console.error('Error loading branches:', error);
      // Always fall back to the full predefined list
      setAvailableBranches(ALL_REGIONS);
    }
  };
  useEffect(() => {
    loadCustomers();
    loadBranches();
  }, []);
// Prefill and lock region for regional users
const normalizeToRegionCode = (r?: string) => {
  if (!r) return r as any;
  let s = r.toString().trim().toUpperCase().replace(/\s+/g, ' ');
  if (!s.endsWith(' BRANCH')) s = `${s} BRANCH`;
  return s;
};

useEffect(() => {
  if (isRegional && userRegion) {
    setFormData(prev => ({ ...prev, region: normalizeToRegionCode(userRegion) }));
  }
}, [isRegional, userRegion]);

// Fallback: derive region from profile or RPC if metadata missing
useEffect(() => {
  const ensureRegion = async () => {
    if (!isRegional) return;
    if (formData.region) return;

    if (userRegion) {
      setFormData(prev => ({ ...prev, region: normalizeToRegionCode(userRegion) }));
      return;
    }

    try {
      if (user?.id) {
        const { data: profileRaw } = await supabase
          .from('profiles')
          .select('region_code, selected_branch, branch_name')
          .eq('user_id', user.id)
          .single();
        const profile: any = profileRaw as any;
        const candidate = profile?.region_code || profile?.selected_branch || profile?.branch_name;
        if (candidate) {
          setFormData(prev => ({ ...prev, region: normalizeToRegionCode(candidate) }));
          return;
        }
      }
      const { data: current } = await supabase.rpc('current_region');
      if (current) {
        setFormData(prev => ({ ...prev, region: normalizeToRegionCode(current) }));
      }
    } catch (e) {
      // ignore, RLS will still restrict server-side
    }
  };
  ensureRegion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [isRegional, userRegion, user?.id]);

  // Filter customers based on search term only (no region rule)
  useEffect(() => {
    const filterCustomers = async () => {
      const minChars = 1;

      let candidates = customerList;

      // Exclude already selected customer from suggestions
      if (formData.selectedCustomerNumber) {
        candidates = candidates.filter(
          (customer) => customer.number !== formData.selectedCustomerNumber
        );
      }

      // If a region is selected, restrict candidates to that region (with normalization)
      const normalizeRegion = (r?: string) =>
        (r || '')
          .toString()
          .toUpperCase()
          .replace(/BRANCH/g, '')
          .replace(/[^A-Z]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      if (formData.region) {
        const target = normalizeRegion(formData.region);
        candidates = candidates.filter((c) => normalizeRegion(c.region) === target);
      }

      const term = (customerSearchTerm || '').toLowerCase().trim();
      let filtered = candidates;

      if (term.length >= minChars) {
        // Smart type-ahead search (case-insensitive, matches name or number)
        filtered = candidates.filter(
          (customer) =>
            (customer.name || '').toLowerCase().includes(term) ||
            (customer.number || '').toLowerCase().includes(term)
        );
      } else {
        // Wait until user types the minimum characters
        filtered = [];
      }

      // Sort and cap results for performance
      filtered = filtered
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(0, 50);

      setFilteredCustomers(filtered);

      // Show dropdown when we have results
      const shouldShowDropdown = !isNewCustomer && term.length >= minChars && filtered.length > 0;
      setShowDropdown(shouldShowDropdown);
    };

    // Debounce search for better performance
    const timeoutId = setTimeout(filterCustomers, 150);
    return () => clearTimeout(timeoutId);
  }, [customerList, customerSearchTerm, formData.selectedCustomerNumber, isNewCustomer]);

  // Enhanced function to save new customer with immediate availability
  const saveNewCustomer = async () => {
    if (!formData.newCustomerName || !formData.newCustomerAddress || !formData.region) {
      toast({
        title: "Validation Error",
        description: "Region, customer name and address are required for new customers",
        variant: "destructive",
      });
      return null;
    }

    try {
      // Generate customer number
      const { data: customerNumber, error: numberError } = await supabase
        .rpc('generate_customer_number');
      
      if (numberError) throw numberError;

      const claims = checkAccess(user);
      const regionUsed = claims.role === 'regional' && claims.region ? claims.region : formData.region;

      // Insert new customer
      const { data, error } = await supabase
        .from('customers')
        .insert([{
          customer_number: customerNumber,
          customer_name: formData.newCustomerName,
          address: formData.newCustomerAddress,
          contact_person: formData.newCustomerContact,
          phone: formData.newCustomerPhone,
          email: formData.newCustomerEmail,
          region: regionUsed
        }])
        .select()
        .single();

      if (error) throw error;

      // Create new customer object
      const newCustomer = {
        number: data.customer_number,
        name: data.customer_name,
        address: data.address,
        region: data.region,
        contact_person: data.contact_person || '',
        phone: data.phone || '',
        email: data.email || ''
      };
      
      // Update customer list immediately for instant availability
      setCustomerList(prev => {
        const updated = [...prev, newCustomer].sort((a, b) => a.name.localeCompare(b.name));
        return updated;
      });
      
      // Auto-fill form with new customer data
      setFormData(prev => ({
        ...prev,
        selectedCustomerNumber: data.customer_number,
        selectedCustomerName: data.customer_name,
        customerAddress: data.address,
        // Clear new customer fields
        newCustomerName: '',
        newCustomerAddress: '',
        newCustomerContact: '',
        newCustomerPhone: '',
        newCustomerEmail: ''
      }));

      setIsNewCustomer(false);
      setCustomerSearchTerm('');

      toast({
        title: "Customer Added Successfully",
        description: `${data.customer_name} is now available for future searches`,
      });

      return data;
    } catch (error) {
      console.error('Error saving customer:', error);
      toast({
        title: "Error",
        description: "Failed to save new customer. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };
  // Enhanced function to handle customer selection with auto-fill
  const handleCustomerSelection = (customer: any) => {
    setFormData(prev => ({
      ...prev,
      selectedCustomerNumber: customer.number,
      selectedCustomerName: customer.name,
      customerAddress: customer.address,
      // Auto-fill additional fields
      city: customer.city || '',
      state: customer.state || '',
      country: customer.country || 'INDIA',
      postalCode: customer.postal_code || ''
    }));
    
    setCustomerSearchTerm(customer.name); // Display selected customer name
    setShowDropdown(false); // Auto-close dropdown
    setIsNewCustomer(false);
    
    toast({
      title: "Customer Selected",
      description: `${customer.name} - Customer data auto-filled`,
    });
  };

  // Handle adding new customer
  const handleAddNewCustomer = () => {
    setIsNewCustomer(true);
    setCustomerSearchTerm('');
    setShowDropdown(false);
    setFormData(prev => ({
      ...prev,
      selectedCustomerNumber: '',
      selectedCustomerName: '',
      customerAddress: ''
    }));
  };

  // Handle input field focus/click to show dropdown
  const handleCustomerInputFocus = () => {
    const isSEA = formData.region === 'SEA BRANCH';
    const minChars = isSEA ? 3 : 1;
    if (formData.region && !isNewCustomer && customerSearchTerm.length >= minChars) {
      setShowDropdown(true);
    }
  };

  // Handle customer search input change
  const handleCustomerSearchChange = (value: string) => {
    setCustomerSearchTerm(value);
    // If user clears the field, reset selection
    if (value === '') {
      setFormData(prev => ({
        ...prev,
        selectedCustomerNumber: '',
        selectedCustomerName: '',
        customerAddress: '',
        city: '',
        state: '',
        country: '',
        postalCode: ''
      }));
      setShowDropdown(false);
    }
  };

  // Clear customer selection when region changes
  const handleRegionChange = (region: string) => {
    setFormData(prev => ({
      ...prev,
      region,
      selectedCustomerNumber: '',
      selectedCustomerName: '',
      customerAddress: '',
      city: '',
      state: '',
      country: '',
      postalCode: ''
    }));
    setCustomerSearchTerm('');
    setShowDropdown(false);
    setIsNewCustomer(false);
  };

  // Extract unique values for dropdowns from millVisitData

  // Extract unique values for dropdowns
  const uniqueCustomers = useMemo(() => {
    if (!millVisitData || !Array.isArray(millVisitData)) {
      return [];
    }
    const customers = new Map();
    millVisitData.forEach(item => {
      if (item?.Customer_number && item?.CUSTOMER_NAME && !customers.has(item.Customer_number)) {
        customers.set(item.Customer_number, {
          number: item.Customer_number,
          name: item.CUSTOMER_NAME
        });
      }
    });
    return Array.from(customers.values()).sort((a, b) => a.number.localeCompare(b.number));
  }, [millVisitData]);

  const uniqueCardModels = useMemo(() => {
    if (!millVisitData || !Array.isArray(millVisitData)) return [];
    const models = new Set();
    millVisitData.forEach(item => {
      if (item?.Card_Model) models.add(item.Card_Model);
    });
    return Array.from(models).sort();
  }, [millVisitData]);

  const uniqueRMProcessed = useMemo(() => {
    if (!millVisitData || !Array.isArray(millVisitData)) return [];
    const rms = new Set();
    millVisitData.forEach(item => {
      if (item?.RM_Prccsd) rms.add(item.RM_Prccsd);
    });
    return Array.from(rms).sort();
  }, [millVisitData]);

  const uniqueSuppliers = useMemo(() => {
    const predefinedSuppliers = ['Bekaert', 'Graf', 'Geron', 'UCC', 'Other'];
    if (!millVisitData || !Array.isArray(millVisitData)) return predefinedSuppliers;
    const suppliers = new Set(predefinedSuppliers);
    millVisitData.forEach(item => {
      if (item?.Current_Supplier) suppliers.add(item.Current_Supplier);
    });
    return Array.from(suppliers).sort();
  }, [millVisitData]);

  // Filter functions for dynamic data
  const getCardModelsForCustomer = (customerNumber: string) => {
    if (!customerNumber || !millVisitData || !Array.isArray(millVisitData)) return [];
    const models = new Set<string>();
    millVisitData
      .filter(item => item?.Customer_number === customerNumber)
      .forEach(item => {
        if (item?.Card_Model && typeof item.Card_Model === 'string') {
          models.add(item.Card_Model);
        }
      });
    return Array.from(models).sort();
  };

  const getCardClassForModel = (cardModel: string) => {
    if (!cardModel || !millVisitData || !Array.isArray(millVisitData)) return '';
    const match = millVisitData.find(item => item?.Card_Model === cardModel);
    return match?.card_class || '';
  };

  const getAvailabilityForCustomerModel = (customerNumber: string, cardModel: string) => {
    if (!customerNumber || !cardModel || !millVisitData || !Array.isArray(millVisitData)) return '0';
    const match = millVisitData.find(item => 
      item?.Customer_number === customerNumber && item?.Card_Model === cardModel
    );
    return match?.Current_Crd_Nos || '0';
  };

  // Card specs dependent dropdowns (models -> RM -> class)
  const allCardModels = useMemo(() => getUniqueCardModels(), []);
  const rmOptions = useMemo(() => (
    formData.selectedCardModel ? getRMOptionsForModel(formData.selectedCardModel) : []
  ), [formData.selectedCardModel]);
  const classOptions = useMemo(() => (
    formData.selectedCardModel && formData.selectedRMProcessed
      ? getCardClassOptions(formData.selectedCardModel, formData.selectedRMProcessed)
      : []
  ), [formData.selectedCardModel, formData.selectedRMProcessed]);

  useEffect(() => {
    if (!formData.selectedCardModel) {
      setFormData(prev => ({ ...prev, selectedRMProcessed: '', selectedCardClass: '' }));
      return;
    }
    const rms = getRMOptionsForModel(formData.selectedCardModel);
    if (rms.length === 1 && formData.selectedRMProcessed !== rms[0]) {
      setFormData(prev => ({ ...prev, selectedRMProcessed: rms[0] }));
    } else if (!rms.includes(formData.selectedRMProcessed)) {
      setFormData(prev => ({ ...prev, selectedRMProcessed: '' }));
    }
  }, [formData.selectedCardModel]);

  useEffect(() => {
    if (!formData.selectedCardModel || !formData.selectedRMProcessed) {
      setFormData(prev => ({ ...prev, selectedCardClass: '' }));
      return;
    }
    const classes = getCardClassOptions(formData.selectedCardModel, formData.selectedRMProcessed);
    if (classes.length === 1 && formData.selectedCardClass !== classes[0]) {
      setFormData(prev => ({ ...prev, selectedCardClass: classes[0] }));
    } else if (!classes.includes(formData.selectedCardClass)) {
      setFormData(prev => ({ ...prev, selectedCardClass: '' }));
    }
  }, [formData.selectedRMProcessed, formData.selectedCardModel]);

  // Location data
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
    'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal'
  ];

  const stateCities: { [key: string]: string[] } = {
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Mahbubnagar', 'Adilabad', 'Medak', 'Nalgonda', 'Rangareddy', 'Sangareddy'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Dindigul', 'Tiruppur', 'Hosur', 'Kancheepuram'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Thane', 'Kolhapur', 'Sangli', 'Amravati', 'Nanded', 'Akola', 'Jalgaon', 'Satara'],
    'Karnataka': ['Bengaluru', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga', 'Davangere', 'Bellary', 'Bijapur', 'Shimoga', 'Tumkur', 'Raichur', 'Hassan'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Anand', 'Bharuch', 'Mehsana', 'Morbi', 'Vapi', 'Navsari'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Alappuzha', 'Malappuram', 'Kannur', 'Kasaragod', 'Pathanamthitta', 'Idukki'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Malda', 'Kharagpur', 'Haldia', 'Burdwan', 'Kalyani', 'Krishnanagar', 'Midnapore'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Udaipur', 'Ajmer', 'Bhilwara', 'Alwar', 'Bharatpur', 'Pali', 'Sikar', 'Tonk', 'Chittorgarh'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Meerut', 'Varanasi', 'Allahabad', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Noida', 'Faizabad'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa', 'Khandwa', 'Morena', 'Singrauli'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Sasaram'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur', 'Sambalpur', 'Puri', 'Balasore', 'Baripada', 'Bhadrak', 'Jharsuguda', 'Jeypore', 'Kendrapara'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon', 'Dhubri', 'Karimganj', 'Goalpara', 'Sivasagar'],
    'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur', 'Batala', 'Moga', 'Abohar', 'Khanna'],
    'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Panchkula', 'Bhiwani', 'Sirsa', 'Jind'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar', 'Chatra', 'Chaibasa', 'Dumka'],
    'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Kullu', 'Hamirpur', 'Una', 'Bilaspur', 'Chamba', 'Kangra', 'Sirmaur', 'Kinnaur'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Kashipur', 'Rishikesh', 'Kotdwar', 'Rudrapur', 'Ramnagar', 'Pithoragarh', 'Almora', 'Nainital'],
    'Goa': ['Panaji', 'Vasco da Gama', 'Margao', 'Mapusa', 'Ponda', 'Bicholim', 'Curchorem', 'Sanquelim', 'Cuncolim', 'Quepem', 'Canacona', 'Sanguem'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Korba', 'Bilaspur', 'Durg', 'Rajnandgaon', 'Jagdalpur', 'Raigarh', 'Ambikapur', 'Mahasamund', 'Dhamtari', 'Kanker'],
    'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Bomdila', 'Tezpur', 'Ziro', 'Along', 'Basar', 'Khonsa', 'Seppa', 'Tezu', 'Roing'],
    'Manipur': ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Kakching', 'Ukhrul', 'Senapati', 'Tamenglong', 'Chandel', 'Jiribam', 'Kangpokpi', 'Tengnoupal'],
    'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongpoh', 'Baghmara', 'Williamnagar', 'Nongstoin', 'Resubelpara', 'Ampati', 'Mairang', 'Khliehriat', 'Mawkyrwat'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Saiha', 'Champhai', 'Kolasib', 'Serchhip', 'Mamit', 'Lawngtlai', 'Saitual', 'Khawzawl', 'Hnahthial', 'Demagiri'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Phek', 'Kiphire', 'Longleng', 'Peren', 'Mon', 'Noklak'],
    'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan', 'Jorethang', 'Rangpo', 'Singtam', 'Melli', 'Rongli', 'Yuksom', 'Pelling', 'Ravangla'],
    'Tripura': ['Agartala', 'Dharmanagar', 'Udaipur', 'Kailasahar', 'Belonia', 'Khowai', 'Ambassa', 'Teliamura', 'Santirbazar', 'Kumarghat', 'Sonamura', 'Sabroom'],
    'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Kupwara', 'Pulwama', 'Udhampur', 'Kathua', 'Doda', 'Poonch', 'Rajouri', 'Kargil'],
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Rajahmundry', 'Tirupati', 'Anantapur', 'Chittoor', 'Eluru', 'Ongole', 'Machilipatnam', 'Kadapa']
  };

  const getStatesForCountry = (country: string) => {
    if (country === 'India') {
      return indianStates;
    }
    return [];
  };

  const getCitiesForState = (state: string) => {
    return stateCities[state] || [];
  };

  const handleLocationChange = (field: string, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Reset dependent fields
      if (field === 'country') {
        newData.state = '';
        newData.city = '';
      } else if (field === 'state') {
        newData.city = '';
      }
      
      return newData;
    });
  };

  const addBulkPricingTier = () => {
    setBulkPricingTiers([...bulkPricingTiers, { minQty: "", maxQty: "", pricePerUnit: "" }]);
  };

  const addAdditionalProduct = () => {
    setAdditionalProducts([...additionalProducts, { sku: "", productName: "", quantity: "", unit: "Tons" }]);
  };

  const getFormData = () => {
    const form = document.querySelector('form') as HTMLFormElement;
    const data: any = {};
    
    // Get all input values including the new CCR fields
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach((input: any) => {
      if (input.id && input.value) {
        data[input.id] = input.value;
      }
    });

    // Include formData state values for dropdowns
    data.customerNumber = formData.selectedCustomerNumber;
    data.customerName = formData.selectedCustomerName;
    data.cardModel = formData.selectedCardModel;
    data.cardClass = formData.selectedCardClass;
    data.rmProcessed = formData.selectedRMProcessed;
    data.currentSupplier = formData.selectedCurrentSupplier;
    data.region = formData.region;
    
    // Include new CCR fields
    data.setPurFrmJan = formData.setPurFrmJan;
    data.cardDueNextSixMonths = formData.cardDueNextSixMonths;
    data.yarnIPI = formData.yarnIPI;
    data.nrePercent = formData.nrePercent;
    data.neps = formData.neps;
    data.shortfallReason = formData.shortfallReason;
    data.tonProcss100 = formData.tonProcss100;
    data.tonnagePrcss10 = formData.tonnagePrcss10;
    data.prodRate = formData.prodRate;
    
    // Include new Card Details fields
    data.noOfCards = formData.noOfCards;
    data.extraCardDetail1 = formData.extraCardDetail1;
    data.extraCardDetail2 = formData.extraCardDetail2;
    data.extraCardDetail3 = formData.extraCardDetail3;
    
    // Include new Current Reclothing Status fields
    data.selectedCardModelReclothing = formData.selectedCardModelReclothing;
    data.noOfSets = formData.noOfSets;
    data.extraDetail1 = formData.extraDetail1;
    data.extraDetail2 = formData.extraDetail2;
    
    // Include other supplier if applicable
    data.otherSupplier = formData.otherSupplier;
    
    // Include Card Performance Report fields
    data.cardDetails = formData.cardDetails;
    data.existingNRE = formData.existingNRE;
    data.existingNEPS = formData.existingNEPS;

    // Include location data
    if (locationData) {
      data.latitude = locationData.latitude;
      data.longitude = locationData.longitude;
      data.accuracy = locationData.accuracy;
      data.timestamp = locationData.timestamp;
    }

    return data;
  };

  const exportToPDF = async (data: any) => {
    const pdf = new jsPDF();
    
    // Add company header
    pdf.setFontSize(16);
    pdf.setFont("helvetica", "bold");
    pdf.text("The Indian Card Clothing Co. LTD. Mill Visit Report", 20, 30);
    
    // Add form data
    let yPosition = 60;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    
    Object.entries(data).forEach(([key, value]) => {
      if (value && yPosition < 280) {
        pdf.text(`${key}: ${value}`, 20, yPosition);
        yPosition += 10;
      }
    });
    
    pdf.save("customer-contact-report.pdf");
  };

  const exportToExcel = (data: any) => {
    const workbook = XLSX.utils.book_new();
    
    // Create structured data for CCR
    const worksheetData = [
      ["The Indian Card Clothing Co. LTD. Mill Visit Report"],
      [""],
      ["Basic Information"],
      ["Visit Date", data.visitDate || ""],
      ["Customer Number", data.customerNumber || ""],
      ["Customer Name", data.customerName || ""],
      ["Region", data.region || ""],
      [""],
      ["Location Details"],
      ["Country", data.country || ""],
      ["State", data.state || ""],
      ["City", data.city || ""],
      ["Latitude", data.latitude || ""],
      ["Longitude", data.longitude || ""],
      [""],
      ["Card Details"],
      ["Card Model", data.cardModel || ""],
      ["Card Class", data.cardClass || ""],
      ["RM Processed", data.rmProcessed || ""],
      ["No. of Cards", data.noOfCards || ""],
      ["Extra Card Detail 1", data.extraCardDetail1 || ""],
      ["Extra Card Detail 2", data.extraCardDetail2 || ""],
      ["Extra Card Detail 3", data.extraCardDetail3 || ""],
      [""],
      ["Current Reclothing Status"],
      ["Card Model", data.selectedCardModelReclothing || ""],
      ["Current Supplier", data.currentSupplier || ""],
      ["Other Supplier", data.otherSupplier || ""],
      ["No. of Sets", data.noOfSets || ""],
      ["Annual Reclothing Required", data.setPurFrmJan || ""],
      ["Card Due Next Six Months", data.cardDueNextSixMonths || ""],
      ["Extra Detail 1", data.extraDetail1 || ""],
      ["Extra Detail 2", data.extraDetail2 || ""],
      [""],
      ["Card Performance Report"],
      ["Card Details", data.cardDetails || ""],
      ["Tonnage Process", data.tonProcss100 || ""],
      ["Production Rate", data.prodRate || ""],
      ["Shortfall Reason", data.shortfallReason || ""],
      ["Existing NRE", data.existingNRE || ""],
      ["Expected NRE", data.nrePercent || ""],
      ["Existing NEPS", data.existingNEPS || ""],
      ["Expected NEPS", data.neps || ""],
      ["Yarn IPI", data.yarnIPI || ""],
      [""],
      ["Expected Sales Value", data.expectedSalesValue ? `₹${data.expectedSalesValue}` : ""]
    ];
    
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, "CCR Report");
    XLSX.writeFile(workbook, "customer-contact-report.xlsx");
  };

  const exportToWord = async (data: any) => {
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: "The Indian Card Clothing Co. LTD. Mill Visit Report",
                bold: true,
                size: 32
              })
            ]
          }),
          new Paragraph({ text: "" }),
          ...Object.entries(data).map(([key, value]) => 
            new Paragraph({
              children: [
                new TextRun({
                  text: `${key}: ${value}`,
                  size: 24
                })
              ]
            })
          )
        ]
      }]
    });

    const buffer = await Packer.toBuffer(doc);
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customer-contact-report.docx";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    if (!exportFormat) {
      toast({
        title: "Export Format Required",
        description: "Please select an export format",
        variant: "destructive",
      });
      return;
    }

    const data = getFormData();
    
    try {
      switch (exportFormat) {
        case 'pdf':
          await exportToPDF(data);
          break;
        case 'excel':
          exportToExcel(data);
          break;
        case 'word':
          await exportToWord(data);
          break;
        default:
          throw new Error('Invalid export format');
      }
      
      toast({
        title: "Export Successful",
        description: `Report exported as ${exportFormat.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting the report",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If new customer is selected but not saved, save it first
    if (isNewCustomer && formData.newCustomerName) {
      const newCustomerData = await saveNewCustomer();
      if (!newCustomerData) {
        // If saving new customer failed, don't proceed with form submission
        return;
      }
    }

    // Validation for form submission
    if (!formData.selectedCustomerNumber || !formData.selectedCustomerName) {
      toast({
        title: "Validation Error",
        description: "Please select or create a customer before submitting",
        variant: "destructive",
      });
      return;
    }
    if (!formData.region) {
      toast({
        title: "Validation Error",
        description: "Please select a region",
        variant: "destructive",
      });
      return;
    }
    
    const data = getFormData();
    
    try {
      // Derive representative name from profile or fallback to email
      let representativeName = user?.email || 'Unknown';
      try {
        if (user?.id) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('first_name, last_name, email')
            .eq('user_id', user.id)
            .single();
          if (prof) {
            const fn = (prof as any).first_name || '';
            const ln = (prof as any).last_name || '';
            const full = `${fn} ${ln}`.trim();
            representativeName = full || (prof as any).email || representativeName;
          }
        }
      } catch {}

      // Customer contact resolution
      const existing = customerList.find(c => c.number === formData.selectedCustomerNumber);
      const customerContact = isNewCustomer ? (formData.newCustomerContact || 'N/A') : (existing?.contact_person || 'N/A');

      // Normalize region code and build visit number
      const regionCode = normalizeToRegionCode(formData.region);
      const visitNumber = `SV-${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0,14)}`;

      // Map payload to DB columns explicitly
      const payload: any = {
        visit_date: (data.visitDate || new Date().toISOString().slice(0,10)),
        customer_name: formData.selectedCustomerName,
        customer_contact: customerContact,
        visit_type: 'support',
        representative_name: representativeName,
        purpose: 'Mill visit report submission',
        outcome: null,
        status: 'completed',
        notes: null,
        branch_name: regionCode,
        region_code: regionCode,
        visit_number: visitNumber,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        location_accuracy: locationData.accuracy as any,
        location_timestamp: locationData.timestamp as any,
        expected_sales_value: formData.expectedSalesValue ? parseFloat(formData.expectedSalesValue) : null,
        created_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('sales_visits').insert([payload]);
      if (error) throw error;

      toast({ title: 'Success', description: 'Visit report submitted successfully' });

      // Fire-and-forget email notification (errors logged but non-blocking)
      try {
        await supabase.functions.invoke('send-sales-visit-email', {
          body: {
            customer_name: formData.selectedCustomerName,
            region: formData.region,
            representative_name: representativeName,
            visit_number: visitNumber,
          },
        });
      } catch (e) {
        console.warn('Sales visit email send failed:', e);
      }

      // Reset form after successful submission
      setFormData({
        country: '',
        state: '',
        city: '',
        postalCode: '',
        selectedCustomerNumber: '',
        selectedCustomerName: '',
        selectedCardModel: '',
        selectedCardClass: '',
        selectedRMProcessed: '',
        selectedCurrentSupplier: '',
        setPurFrmJan: '',
        cardDueNextSixMonths: '',
        yarnIPI: '',
        nrePercent: '',
        neps: '',
        shortfallReason: '',
        tonProcss100: '',
        tonnagePrcss10: '',
        prodRate: '',
        region: '',
        newCustomerName: '',
        newCustomerAddress: '',
        newCustomerContact: '',
        newCustomerPhone: '',
        newCustomerEmail: '',
        customerAddress: '',
        noOfCards: '',
        extraCardDetail1: '',
        extraCardDetail2: '',
        extraCardDetail3: '',
        selectedCardModelReclothing: '',
        noOfSets: '',
        extraDetail1: '',
        extraDetail2: '',
        otherSupplier: '',
        cardDetails: '',
        existingNRE: '',
        existingNEPS: '',
        expectedSalesValue: ''
      });
      setExtraCardDetailsCount(1);
      setIsNewCustomer(false);
    } catch (error) {
      console.error('Submit error:', error);
      toast({
        title: "Error",
        description: "Failed to submit the report",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">The Indian Card Clothing Co. LTD. Mill Visit Report</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Visit Information</CardTitle>
              <CardDescription>Basic details about the sales visit</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="visitDate">Visit Date *</Label>
                <Input type="date" id="visitDate" name="visitDate" defaultValue="2025-01-30" required />
              </div>
              
              <div>
                <Label>Region *</Label>
                {canEditBranch ? (
                  <Select 
                    value={formData.region} 
                    onValueChange={handleRegionChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border border-border z-50">
                      {availableBranches.map((branch) => (
                        <SelectItem key={branch} value={branch}>
                          {branch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={formData.region}
                    readOnly
                    className="bg-muted"
                    placeholder="Your assigned branch"
                  />
                )}
                {!canEditBranch && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Branch is auto-filled from your profile (read-only)
                  </p>
                )}
              </div>

              {/* Smart Customer Name Search with Auto-fill */}
               <div className="md:order-1">
                 <Label>Customer Name *</Label>
                 <div className="relative">
                   <Input
                     value={isNewCustomer ? formData.newCustomerName : customerSearchTerm || formData.selectedCustomerName}
                      onChange={(e) => {
                        if (isNewCustomer) {
                          setFormData(prev => ({ ...prev, newCustomerName: e.target.value }));
                        } else {
                          handleCustomerSearchChange(e.target.value);
                        }
                      }}
                      onFocus={handleCustomerInputFocus}
                      onClick={handleCustomerInputFocus}
                     placeholder={
                       isNewCustomer 
                         ? "Enter new customer name" 
                     : formData.region
                           ? (formData.region === 'SEA BRANCH'
                              ? 'Type at least 3 letters to search customers...'
                              : 'Type to search customers...')
                           : 'Please select a region first'
                     }
                     required
                     disabled={!formData.region && !isNewCustomer}
                     className="pr-10"
                   />
                   {!isNewCustomer && formData.region && (
                     <Button
                       type="button"
                       variant="ghost"
                       size="sm"
                       className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-accent"
                        onClick={handleAddNewCustomer}
                       title="Add New Customer"
                     >
                       <Plus className="h-4 w-4" />
                     </Button>
                   )}
                 </div>
                 
                  {/* Smart Dropdown Results with Live Search */}
                   {showDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-popover bg-background border border-border rounded-md shadow-lg max-h-64 overflow-hidden">
                      {filteredCustomers.length > 0 ? (
                        <>
                          <div className="max-h-52 overflow-auto">
                            {filteredCustomers.map((customer, index) => (
                             <div
                               key={`${customer?.number || 'unknown'}-${index}`}
                               className="px-4 py-3 cursor-pointer hover:bg-accent hover:text-accent-foreground border-b border-border/50 last:border-b-0 transition-colors"
                                onClick={() => handleCustomerSelection(customer)}
                             >
                               <div className="font-medium text-sm">{customer.name}</div>
                               <div className="text-xs text-muted-foreground flex items-center gap-2">
                                 <span>#{customer.number}</span>
                                 {customer.region && (
                                   <>
                                     <span>•</span>
                                     <span className="truncate">{customer.region}</span>
                                   </>
                                 )}
                                 {customer.address && (
                                   <>
                                     <span>•</span>
                                     <span className="truncate">{customer.address}</span>
                                   </>
                                 )}
                               </div>
                             </div>
                           ))}
                         </div>
                         <div className="px-4 py-3 border-t border-border bg-muted/30">
                           <Button
                             type="button"
                             variant="ghost"
                             size="sm"
                             className="w-full justify-start text-primary hover:text-primary-foreground hover:bg-primary"
                              onClick={handleAddNewCustomer}
                           >
                             <Plus className="h-4 w-4 mr-2" />
                             Add "{customerSearchTerm}" as new customer
                           </Button>
                         </div>
                       </>
                     ) : (
                       <div className="px-4 py-8 text-center">
                         <div className="text-muted-foreground text-sm mb-3">
                           No customers found for "{customerSearchTerm}" in {formData.region}
                         </div>
                         <Button
                           type="button"
                           variant="outline"
                           size="sm"
                            onClick={handleAddNewCustomer}
                         >
                           <Plus className="h-4 w-4 mr-2" />
                           Add "{customerSearchTerm}" as new customer
                         </Button>
                       </div>
                     )}
                   </div>
                 )}

                 {/* New Customer Mode Toggle */}
                 {isNewCustomer && (
                   <div className="mt-2">
                     <Button
                       type="button"
                       variant="outline"
                       size="sm"
                       onClick={() => {
                         setIsNewCustomer(false);
                         setFormData(prev => ({
                           ...prev,
                           newCustomerName: '',
                           newCustomerAddress: '',
                           newCustomerContact: '',
                           newCustomerPhone: '',
                           newCustomerEmail: ''
                         }));
                       }}
                     >
                       ← Back to customer search
                     </Button>
                   </div>
                 )}
               </div>

              {/* Customer Number Display (Auto-filled) */}
               <div className="md:order-2">
                <Label>Customer Number *</Label>
                {!isNewCustomer ? (
                  <Input 
                    value={formData.selectedCustomerNumber}
                    placeholder="Will auto-fill when customer is selected"
                    readOnly
                    className="bg-muted"
                  />
                ) : (
                  <Input 
                    value="Will be generated automatically"
                    readOnly
                    className="bg-muted"
                  />
                )}
              </div>

               {/* Address Field */}
               <div className="md:col-span-2 md:order-3">
                 <Label htmlFor="customerAddress">Address *</Label>
                 {isNewCustomer ? (
                   <Textarea
                     value={formData.newCustomerAddress}
                     onChange={(e) => setFormData(prev => ({ ...prev, newCustomerAddress: e.target.value }))}
                     placeholder="Enter customer address"
                     required
                   />
                 ) : (
                   <Textarea
                     value={formData.customerAddress}
                     onChange={(e) => setFormData(prev => ({ ...prev, customerAddress: e.target.value }))}
                     placeholder="Address will auto-fill when customer is selected"
                     className={formData.selectedCustomerName ? "bg-muted" : ""}
                     readOnly={!!formData.selectedCustomerName}
                   />
                 )}
               </div>

               {/* New Customer Additional Fields */}
               {isNewCustomer && (
                 <>
                   <div>
                     <Label htmlFor="newCustomerContact">Contact Person</Label>
                     <Input
                       value={formData.newCustomerContact}
                       onChange={(e) => setFormData(prev => ({ ...prev, newCustomerContact: e.target.value }))}
                       placeholder="Enter contact person"
                     />
                   </div>

                   <div>
                     <Label htmlFor="newCustomerPhone">Phone</Label>
                     <Input
                       value={formData.newCustomerPhone}
                       onChange={(e) => setFormData(prev => ({ ...prev, newCustomerPhone: e.target.value }))}
                       placeholder="Enter phone number"
                     />
                   </div>

                   <div>
                     <Label htmlFor="newCustomerEmail">Email</Label>
                     <Input
                       type="email"
                       value={formData.newCustomerEmail}
                       onChange={(e) => setFormData(prev => ({ ...prev, newCustomerEmail: e.target.value }))}
                       placeholder="Enter email address"
                     />
                   </div>

                   <div className="md:col-span-3">
                     <Button
                       type="button"
                       onClick={saveNewCustomer}
                       variant="outline"
                       className="w-full"
                     >
                       Save New Customer
                     </Button>
                   </div>
                 </>
               )}

            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle>Location Details</CardTitle>
              <CardDescription>Customer location and visit coordinates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <Label>Country *</Label>
                  <Select value={formData.country} onValueChange={(value) => handleLocationChange('country', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="India">India</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>State *</Label>
                  <Select 
                    value={formData.state} 
                    onValueChange={(value) => handleLocationChange('state', value)}
                    disabled={!formData.country}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {getStatesForCountry(formData.country).map((state) => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>City *</Label>
                  <Select 
                    value={formData.city} 
                    onValueChange={(value) => handleLocationChange('city', value)}
                    disabled={!formData.state}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {getCitiesForState(formData.state).map((city) => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Postal Code</Label>
                  <Input
                    value={formData.postalCode || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, postalCode: e.target.value }))}
                    placeholder="Enter postal code"
                  />
                </div>
              </div>
              
              <div>
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  GPS Location Capture
                </Label>
                <LocationCapture className="mt-4" />
              </div>
            </CardContent>
          </Card>

          {/* Card Details */}
          <Card>
            <CardHeader>
              <CardTitle>Card Details</CardTitle>
              <CardDescription>Card specifications and processing details</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Card Model Dropdown */}
              <div>
                <Label>Card Model *</Label>
                <Combobox
                  value={formData.selectedCardModel}
                  onChange={(value) => {
                    setFormData(prev => ({
                      ...prev,
                      selectedCardModel: value,
                      selectedRMProcessed: '',
                      selectedCardClass: ''
                    }));
                  }}
                  options={allCardModels.map((m) => ({ value: m }))}
                  placeholder="Search card model..."
                  emptyMessage="No card models found"
                />
                {formData.selectedCustomerNumber && formData.selectedCardModel && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    Availability: {getAvailabilityForCustomerModel(formData.selectedCustomerNumber, formData.selectedCardModel)} cards
                  </div>
                )}
              </div>

              {/* RM Processed Dropdown (filtered by Card Model) */}
              <div>
                <Label>RM Processed</Label>
                <Combobox
                  value={formData.selectedRMProcessed}
                  onChange={(value) => {
                    setFormData(prev => ({
                      ...prev,
                      selectedRMProcessed: value,
                      selectedCardClass: ''
                    }));
                  }}
                  options={rmOptions.map((r) => ({ value: r }))}
                  placeholder={formData.selectedCardModel ? "Search RM processed..." : "Select card model first"}
                  emptyMessage={formData.selectedCardModel ? "No RM found" : "Select a card model"}
                  disabled={!formData.selectedCardModel}
                />
              </div>

              {/* Card Class Dropdown (filtered by RM) */}
              <div>
                <Label>Card Class</Label>
                <Combobox
                  value={formData.selectedCardClass}
                  onChange={(value) => setFormData(prev => ({ ...prev, selectedCardClass: value }))}
                  options={classOptions.map((c) => ({ value: c }))}
                  placeholder={formData.selectedRMProcessed ? "Search card class..." : "Select RM processed first"}
                  emptyMessage={formData.selectedRMProcessed ? "No card class found" : "Select RM first"}
                  disabled={!formData.selectedRMProcessed}
                />
              </div>

              {/* No. of Cards */}
              <div>
                <Label htmlFor="noOfCards">No. of Cards</Label>
                <Input
                  id="noOfCards"
                  name="noOfCards"
                  type="number"
                  value={formData.noOfCards}
                  onChange={(e) => setFormData(prev => ({ ...prev, noOfCards: e.target.value }))}
                  placeholder="Enter number of cards"
                />
              </div>

              {/* Extra Card Details */}
              <div className="col-span-full">
                <div className="flex items-center gap-2 mb-3">
                  <Label className="text-sm font-medium">Extra Card Details</Label>
                  {extraCardDetailsCount < 3 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => setExtraCardDetailsCount(prev => Math.min(prev + 1, 3))}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <Input
                      id="extraCardDetail1"
                      name="extraCardDetail1"
                      value={formData.extraCardDetail1}
                      onChange={(e) => setFormData(prev => ({ ...prev, extraCardDetail1: e.target.value }))}
                      placeholder="Enter extra card detail (optional)"
                      className="text-sm"
                    />
                  </div>
                  {extraCardDetailsCount >= 2 && (
                    <div>
                      <Input
                        id="extraCardDetail2"
                        name="extraCardDetail2"
                        value={formData.extraCardDetail2}
                        onChange={(e) => setFormData(prev => ({ ...prev, extraCardDetail2: e.target.value }))}
                        placeholder="Enter extra card detail (optional)"
                        className="text-sm"
                      />
                    </div>
                  )}
                  {extraCardDetailsCount >= 3 && (
                    <div>
                      <Input
                        id="extraCardDetail3"
                        name="extraCardDetail3"
                        value={formData.extraCardDetail3}
                        onChange={(e) => setFormData(prev => ({ ...prev, extraCardDetail3: e.target.value }))}
                        placeholder="Enter extra card detail (optional)"
                        className="text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Reclothing Status */}
          <Card>
            <CardHeader>
              <CardTitle>Current Reclothing Status</CardTitle>
              <CardDescription>Existing equipment and supplier information</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card Model */}
              <div>
                <Label className="text-sm">Card Model</Label>
                <Combobox
                  value={formData.selectedCardModelReclothing}
                  onChange={(value) => setFormData(prev => ({ ...prev, selectedCardModelReclothing: value }))}
                  options={allCardModels.map((m) => ({ value: m }))}
                  placeholder="Search card model..."
                  emptyMessage="No card models found"
                />
              </div>
              
              {/* Current Supplier Dropdown */}
              <div>
                <Label className="text-sm">Current Supplier</Label>
                <Select 
                  value={formData.selectedCurrentSupplier} 
                  onValueChange={(value) => {
                    setFormData(prev => ({
                      ...prev,
                      selectedCurrentSupplier: value,
                      otherSupplier: value === 'Other' ? prev.otherSupplier : ''
                    }));
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select current supplier" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border border-border z-50">
                    {uniqueSuppliers.map((supplier, index) => (
                      <SelectItem key={`${supplier}-${index}`} value={supplier as string}>
                        {supplier as string}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Other Supplier Field - shown when "Other" is selected */}
              {formData.selectedCurrentSupplier === 'Other' && (
                <div className="md:col-span-2">
                  <Label htmlFor="otherSupplier" className="text-sm">Other Supplier Name</Label>
                  <Input
                    id="otherSupplier"
                    name="otherSupplier"
                    value={formData.otherSupplier}
                    onChange={(e) => setFormData(prev => ({ ...prev, otherSupplier: e.target.value }))}
                    placeholder="Enter supplier name"
                    className="h-9"
                    required
                  />
                </div>
              )}

              {/* No. of Sets */}
              <div>
                <Label htmlFor="noOfSets" className="text-sm">No. of Sets</Label>
                <Input 
                  id="noOfSets" 
                  name="noOfSets" 
                  type="number"
                  value={formData.noOfSets}
                  onChange={(e) => setFormData(prev => ({ ...prev, noOfSets: e.target.value }))}
                  placeholder="Enter number of sets"
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="setPurFrmJan" className="text-sm">Annual Reclothing Required</Label>
                <Input 
                  id="setPurFrmJan" 
                  name="setPurFrmJan" 
                  type="number"
                  value={formData.setPurFrmJan}
                  onChange={(e) => setFormData(prev => ({ ...prev, setPurFrmJan: e.target.value }))}
                  placeholder="Enter annual reclothing required"
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="cardDueNextSixMonths" className="text-sm">Card Due Next Six Months</Label>
                <Input 
                  id="cardDueNextSixMonths" 
                  name="cardDueNextSixMonths" 
                  type="number"
                  value={formData.cardDueNextSixMonths}
                  onChange={(e) => setFormData(prev => ({ ...prev, cardDueNextSixMonths: e.target.value }))}
                  placeholder="Enter cards due next six months"
                  className="h-9"
                />
              </div>

              {/* Extra Details */}
              <div>
                <Label htmlFor="extraDetail1" className="text-sm">Extra Detail 1 (Optional)</Label>
                <Input
                  id="extraDetail1"
                  name="extraDetail1"
                  value={formData.extraDetail1}
                  onChange={(e) => setFormData(prev => ({ ...prev, extraDetail1: e.target.value }))}
                  placeholder="Enter extra detail 1"
                  className="h-9"
                />
              </div>

              <div>
                <Label htmlFor="extraDetail2" className="text-sm">Extra Detail 2 (Optional)</Label>
                <Input
                  id="extraDetail2"
                  name="extraDetail2"
                  value={formData.extraDetail2}
                  onChange={(e) => setFormData(prev => ({ ...prev, extraDetail2: e.target.value }))}
                  placeholder="Enter extra detail 2"
                  className="h-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Card Performance Report */}
          <Card>
            <CardHeader>
              <CardTitle>Card Performance Report</CardTitle>
              <CardDescription>Performance details and specifications</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Row 1 */}
              <div>
                <Label htmlFor="cardDetails">Card Details</Label>
                <Input 
                  id="cardDetails" 
                  name="cardDetails"
                  value={formData.cardDetails}
                  onChange={(e) => setFormData(prev => ({ ...prev, cardDetails: e.target.value }))}
                  placeholder="Enter card details" 
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="tonProcss100">Tonnage Process</Label>
                <Input 
                  id="tonProcss100" 
                  name="tonProcss100" 
                  type="number"
                  value={formData.tonProcss100}
                  onChange={(e) => setFormData(prev => ({ ...prev, tonProcss100: e.target.value }))}
                  placeholder="Enter tonnage process" 
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="prodRate">Production Rate</Label>
                <Input 
                  id="prodRate" 
                  name="prodRate" 
                  type="number"
                  value={formData.prodRate}
                  onChange={(e) => setFormData(prev => ({ ...prev, prodRate: e.target.value }))}
                  placeholder="Enter production rate" 
                  className="h-9"
                />
              </div>
              
              {/* Row 2 */}
              <div>
                <Label htmlFor="shortfallReason">Shortfall Reason</Label>
                <Select
                  value={formData.shortfallReason}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, shortfallReason: value }))}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select shortfall reason" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border border-border">
                    <SelectItem value="No shortfall">No shortfall</SelectItem>
                    <SelectItem value="CARDS DON'T EXIST">CARDS DON'T EXIST</SelectItem>
                    <SelectItem value="COMMISSIONS/ COMMERCIALS">COMMISSIONS/ COMMERCIALS</SelectItem>
                    <SelectItem value="COMPLAINT/ LOWER QUALITY">COMPLAINT/ LOWER QUALITY</SelectItem>
                    <SelectItem value="GOODS NOT READY">GOODS NOT READY</SelectItem>
                    <SelectItem value="MILL CLOSED">MILL CLOSED</SelectItem>
                    <SelectItem value="NOT BUDGETED">NOT BUDGETED</SelectItem>
                    <SelectItem value="PARTY CODE CHANGED">PARTY CODE CHANGED</SelectItem>
                    <SelectItem value="PRICE HIGHER">PRICE HIGHER</SelectItem>
                    <SelectItem value="RECLOTHING POSTPONED">RECLOTHING POSTPONED</SelectItem>
                    <SelectItem value="WEAK RELATIONSHIP">WEAK RELATIONSHIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="existingNRE">Existing NRE</Label>
                <Input 
                  id="existingNRE" 
                  name="existingNRE"
                  value={formData.existingNRE}
                  onChange={(e) => setFormData(prev => ({ ...prev, existingNRE: e.target.value }))}
                  placeholder="Enter existing NRE" 
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="nrePercent">Expected NRE</Label>
                <Input 
                  id="nrePercent" 
                  name="nrePercent"
                  value={formData.nrePercent}
                  onChange={(e) => setFormData(prev => ({ ...prev, nrePercent: e.target.value }))}
                  placeholder="Enter expected NRE" 
                  className="h-9"
                />
              </div>
              
              {/* Row 3 */}
              <div>
                <Label htmlFor="existingNEPS">Existing NEPS</Label>
                <Input 
                  id="existingNEPS" 
                  name="existingNEPS"
                  value={formData.existingNEPS}
                  onChange={(e) => setFormData(prev => ({ ...prev, existingNEPS: e.target.value }))}
                  placeholder="Enter existing NEPS" 
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="neps">Expected NEPS</Label>
                <Input 
                  id="neps" 
                  name="neps"
                  value={formData.neps}
                  onChange={(e) => setFormData(prev => ({ ...prev, neps: e.target.value }))}
                  placeholder="Enter expected NEPS" 
                  className="h-9"
                />
              </div>
              
              <div>
                <Label htmlFor="yarnIPI">Yarn IPI</Label>
                <Input 
                  id="yarnIPI" 
                  name="yarnIPI"
                  value={formData.yarnIPI}
                  onChange={(e) => setFormData(prev => ({ ...prev, yarnIPI: e.target.value }))}
                  placeholder="Enter yarn IPI" 
                  className="h-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Expected Sales Value */}
          <Card>
            <CardHeader>
              <CardTitle>Expected Sales Value</CardTitle>
              <CardDescription>Enter the expected sales value for this visit (optional)</CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="expectedSalesValue">Expected Sales Value (₹)</Label>
                <Input 
                  id="expectedSalesValue" 
                  name="expectedSalesValue"
                  type="number"
                  value={formData.expectedSalesValue || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, expectedSalesValue: e.target.value }))}
                  placeholder="Enter expected sales value" 
                  className="h-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
              <CardDescription>Choose format to export the report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Export Format</Label>
                <Select value={exportFormat} onValueChange={setExportFormat}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select export format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="word">Word Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button type="button" onClick={handleExport} className="w-full" disabled={!exportFormat}>
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <Button type="submit" size="lg" className="px-8">
            Submit Visit Report
          </Button>
        </div>
      </form>
    </div>
  );
};