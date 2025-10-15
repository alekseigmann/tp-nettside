"use client";

import type { Company } from "@/app/global";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/utils/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Terminal, Search, Loader2 } from "lucide-react";
import type React from "react";
import { useCallback, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import FileUpload from "../FileUpload";
import { Textarea } from "../ui/textarea";
import { useRouter } from "next/navigation";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import debounce from "lodash/debounce";

const MAX_DESCRIPTION_LENGTH = 1000;

// Create a schema for the form with optional logo for editing
const formSchema = z.object({
  org_number: z
    .string()
    .length(9, { message: "Organisasjonsnummer må være nøyaktig 9 sifre" }) // Exactly 9 characters
    .regex(/^\d+$/, { message: "Organisasjonsnummer må bare inneholde tall" }), // Must be numeric
  company_name: z.string().nonempty({ message: "Firmanavn er påkrevd" }),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
  responsible: z.string(),
  logo: z
    .instanceof(File)
    .refine(
      (file) => {
        return file.type.startsWith("image/");
      },
      { message: "Logoen må være et gyldig bildeformat" }
    )
    .refine(
      (file) => {
        const maxSizeInBytes = 2 * 1024 * 1024;
        return file.size <= maxSizeInBytes;
      },
      { message: "Logoen må være mindre enn 2MB" }
    )
    .optional(),
  key_account: z.boolean(),
});

interface CompanyFormProps {
  initialData?: Company;
}

// Define types for Brreg API responses
interface BrregCompany {
  organisasjonsnummer: string;
  navn: string;
  hjemmeside?: string;
}

interface BrregCompanyDetails {
  organisasjonsnummer: string;
  navn: string;
  hjemmeside?: string;
  forretningsadresse?: {
    adresse?: string[];
    postnummer?: string;
    poststed?: string;
  };
}

export function CompanyForm({ initialData }: CompanyFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [alert, setAlert] = useState(false);
  const [alertdescription, setAlertdescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!initialData;

  // State for Brreg search
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isFetchingOrgDetails, setIsFetchingOrgDetails] = useState(false);

  // Create a form with default values or initial data
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      org_number: initialData ? initialData.org_number.toString() : "",
      company_name: initialData?.company_name || "",
      description: initialData?.description || "",
      responsible: initialData?.responsible || "",
      logo: undefined,
      key_account: initialData?.key_account || false,
    },
  });

  // tRPC queries and mutations
  const { data: adminStudents = [] } =
    trpc.students.getAdminStudents.useQuery();

  const createCompanyMutation = trpc.companies.createCompany.useMutation({
    onSuccess: () => {
      toast.success("Bedrift opprettet");
      router.push("/bedrifter");
    },
    onError: (error) => {
      toast.error(`Feil ved oppretting: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const updateCompanyMutation = trpc.companies.updateCompany.useMutation({
    onSuccess: () => {
      toast.success("Bedrift oppdatert");
      router.push("/bedrifter");
    },
    onError: (error) => {
      toast.error(`Feil ved oppdatering: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Brreg search query
  const {
    data: searchResults = [],
    refetch: refetchSearch,
    isFetching: isSearchFetching,
  } = trpc.companies.searchBrregCompanies.useQuery(
    { name: searchQuery },
    {
      enabled: false, // Don't run automatically
    }
  );

  // Brreg company details query
  const {
    data: companyDetails,
    refetch: refetchCompanyDetails,
    isFetching: isCompanyDetailsFetching,
  } = trpc.companies.getCompanyByOrgNumber.useQuery(
    form.watch("org_number") || "000000000",
    {
      enabled: false, // Don't run automatically
    }
  );

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      if (query.length >= 2) {
        setIsSearching(true);
        setSearchQuery(query);
        refetchSearch()
          .then(() => {
            setShowSearchResults(true);
            setIsSearching(false);
          })
          .catch((error: Error) => {
            toast.error(`Feil ved søk: ${error.message}`);
            setIsSearching(false);
          });
      } else {
        setShowSearchResults(false);
      }
    }, 500),
    [refetchSearch]
  );

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    debouncedSearch(query);
  };

  // Handle company selection from search results
  const handleSelectCompany = (company: BrregCompany) => {
    form.setValue("org_number", company.organisasjonsnummer);
    form.setValue("company_name", company.navn);

    // Set description if website is available
    if (company.hjemmeside) {
      const description = `${company.navn} - ${company.hjemmeside}`;
      form.setValue(
        "description",
        description.substring(0, MAX_DESCRIPTION_LENGTH)
      );
    }

    setShowSearchResults(false);
  };

  // Fetch company details by org number
  const fetchCompanyByOrgNumber = () => {
    const orgNumber = form.watch("org_number");
    if (orgNumber && orgNumber.length === 9) {
      setIsFetchingOrgDetails(true);
      refetchCompanyDetails()
        .then((result) => {
          if (result.data) {
            // Auto-fill form with company details
            form.setValue("company_name", result.data.navn);
            if (result.data.hjemmeside) {
              const description = `${result.data.navn} - ${result.data.hjemmeside}`;
              form.setValue(
                "description",
                description.substring(0, MAX_DESCRIPTION_LENGTH)
              );
            }
            toast.success(
              "Bedriftsinformasjon hentet fra Brønnøysundregistrene"
            );
          } else {
            toast.error("Fant ikke bedrift med dette organisasjonsnummeret");
          }
          setIsFetchingOrgDetails(false);
        })
        .catch((error: Error) => {
          toast.error(`Feil ved henting av bedriftsdetaljer: ${error.message}`);
          setIsFetchingOrgDetails(false);
        });
    } else {
      toast.error("Organisasjonsnummer må være 9 siffer");
    }
  };

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowSearchResults(false);
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        // Update existing company
        let logoUrl = initialData?.logo_url;

        // If a new logo was uploaded, process it
        if (values.logo) {
          const { data, error } = await supabase.storage
            .from("images")
            .upload(`company_logo/${values.logo.name}`, values.logo, {
              cacheControl: "3600",
              upsert: true,
            });

          if (error) {
            console.error("Error uploading logo:", error);
            setIsSubmitting(false);
            return;
          }

          const { data: publicURL } = supabase.storage
            .from("images")
            .getPublicUrl(`company_logo/${values.logo.name}`);

          logoUrl = publicURL.publicUrl;
        }

        // Update company using tRPC
        updateCompanyMutation.mutate({
          id: initialData.id,
          company_name: values.company_name,
          org_number: Number.parseInt(values.org_number),
          description: values.description,
          responsible: values.responsible,
          logo_url: logoUrl,
          key_account: values.key_account,
        });
      } else {
        // Create new company
        // Check if company with same org_number already exists using tRPC
        try {
          // If a logo is not provided, show an error
          if (!values.logo) {
            toast.error("Logo er påkrevd for nye bedrifter");
            setIsSubmitting(false);
            return;
          }

          // Upload logo
          const { data, error } = await supabase.storage
            .from("images")
            .upload(`company_logo/${values.logo.name}`, values.logo, {
              cacheControl: "3600",
              upsert: false,
            });

          if (error) {
            console.error("Error uploading logo:", error);
            setIsSubmitting(false);
            return;
          }

          // Get logo URL
          const { data: publicURL } = supabase.storage
            .from("images")
            .getPublicUrl(`company_logo/${values.logo.name}`);

          // Create company using tRPC
          createCompanyMutation.mutate({
            company_name: values.company_name,
            org_number: Number.parseInt(values.org_number),
            description: values.description,
            responsible: values.responsible,
            logo_url: publicURL.publicUrl,
            key_account: values.key_account,
          });
        } catch (error) {
          setAlertdescription(
            "Det finnes allerede et selskap med dette organisasjonsnummeret"
          );
          setAlert(true);
          setIsSubmitting(false);
        }
      }
    } catch (error) {
      console.error("An unexpected error occurred:", error);
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {/* Brreg Search Section */}
      {!isEditMode && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-2">
            Søk etter bedrift i Brønnøysundregistrene
          </h2>
          <div className="relative">
            <div className="flex items-center w-full bg-gray-50 rounded-md border border-gray-200 px-3 py-2 mb-2">
              <Search className="text-gray-400 mr-2 h-5 w-5" />
              <Input
                placeholder="Søk etter bedriftsnavn..."
                className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                onChange={handleSearchChange}
                onClick={(e) => e.stopPropagation()}
              />
              {isSearching && (
                <Loader2 className="animate-spin h-5 w-5 text-gray-400" />
              )}
            </div>

            {showSearchResults && searchResults.length > 0 && (
              <Card className="absolute w-full bg-white border border-gray-300 rounded shadow-md max-h-60 overflow-y-auto z-10">
                {searchResults.map((company: BrregCompany) => (
                  <div
                    key={company.organisasjonsnummer}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectCompany(company);
                    }}
                  >
                    <div className="font-medium">{company.navn}</div>
                    <div className="text-sm text-gray-500">
                      Org.nr: {company.organisasjonsnummer}
                    </div>
                  </div>
                ))}
              </Card>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Søk etter bedriftsnavn for å hente informasjon fra
            Brønnøysundregistrene
          </p>
        </div>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col w-full space-y-8"
        >
          {alert && (
            <Alert className="bg-red-100 text-red-600 border border-red-600">
              <Terminal className="h-4 w-4" />
              <AlertTitle className="font-bold">Heads up!</AlertTitle>
              <AlertDescription>{alertdescription}</AlertDescription>
            </Alert>
          )}
          <FormField
            control={form.control}
            name="org_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organisasjonsnummer</FormLabel>
                <div className="flex gap-2">
                  <FormControl>
                    <Input type="string" placeholder="9 siffer" {...field} />
                  </FormControl>
                  {!isEditMode && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={fetchCompanyByOrgNumber}
                      disabled={isFetchingOrgDetails}
                    >
                      {isFetchingOrgDetails ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Search className="h-4 w-4 mr-2" />
                      )}
                      Hent info
                    </Button>
                  )}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Navn på firma</FormLabel>
                <FormControl>
                  <Input placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Beskrivelse av selskapet</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder=""
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="logo"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>
                  Logo {isEditMode ? "(Valgfritt ved redigering)" : ""}
                </FormLabel>
                {initialData?.logo_url && (
                  <div className="mb-2">
                    <p className="text-sm text-gray-500 mb-2">
                      Nåværende logo:
                    </p>
                    <img
                      src={initialData.logo_url}
                      alt="Current logo"
                      className="h-16 w-auto object-contain"
                    />
                  </div>
                )}
                <FormControl>
                  <FileUpload field={field} error={fieldState.error} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="responsible"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ansvarlig student (admin)</FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={(value) => field.onChange(value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg ansvarlig" />
                    </SelectTrigger>
                    <SelectContent>
                      {adminStudents.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.firstname} {student.surname}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="key_account"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Key Account</FormLabel>
                  <FormDescription>
                    Merk bedriften som en nøkkelkunde
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/bedrifter")}
            >
              Avbryt
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Lagrer..."
                : isEditMode
                  ? "Oppdater bedrift"
                  : "Opprett bedrift"}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
}
