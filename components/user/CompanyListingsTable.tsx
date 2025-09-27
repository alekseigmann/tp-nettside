"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Company } from "@/app/global";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { type ColumnDef, Row, CellContext } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  RotateCcw,
  ArrowUpDown,
  Plus,
  Trash2,
  Edit,
  MoreVertical,
  Star,
  User,
  Building,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import Link from "next/link";

type CompanyListingsTableProps = {
  companies: Company[];
  isAdmin?: boolean;
};

export default function CompanyListingsTable({
  companies,
  isAdmin = false,
}: CompanyListingsTableProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  // tRPC mutation for deleting a company
  const deleteCompanyMutation = trpc.companies.deleteCompany.useMutation({
    onSuccess: () => {
      toast.success("Bedrift slettet");
      // Refresh the page to update the list
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Feil ved sletting: ${error.message}`);
    },
  });

  // Function to handle delete button click
  const handleDeleteClick = (e: React.MouseEvent, company: Company) => {
    e.stopPropagation(); // Prevent row click event
    setCompanyToDelete(company);
    setDeleteDialogOpen(true);
  };

  // Function to confirm deletion
  const confirmDelete = () => {
    if (companyToDelete && companyToDelete.id) {
      deleteCompanyMutation.mutate(companyToDelete.id);
    }
    setDeleteDialogOpen(false);
    setCompanyToDelete(null);
  };

  // Function to handle edit button click
  const handleEditClick = (e: React.MouseEvent, company: Company) => {
    e.stopPropagation(); // Prevent row click event
    router.push(`/bedrifter/rediger/${company.id}`);
  };

  // Filter companies based on search query
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearchQuery = searchQuery
        ? // Check company name
          (company.company_name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ??
            false) ||
          // Check description
          (company.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ??
            false) ||
          // Check org number
          (company.org_number?.toString().includes(searchQuery) ?? false)
        : true;

      return matchesSearchQuery;
    });
  }, [companies, searchQuery]);

  // Define table columns
  const columns = useMemo<ColumnDef<Company>[]>(
    () => [
      {
        accessorKey: "logo_url",
        header: "",
        cell: ({ row }) => {
          const logo = row.original.logo_url;
          return (
            <div className="w-10 h-10 relative">
              {logo ? (
                <Image
                  src={logo}
                  alt={`${row.original.company_name} logo`}
                  fill
                  className="object-contain"
                />
              ) : (
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <Building className="w-5 h-5 text-gray-500" />
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "company_name",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Bedriftsnavn" />
        ),
        cell: ({ row }) => (
          <div className="font-medium">{row.original.company_name}</div>
        ),
      },

      // Only show org_number column to admins
      ...(isAdmin
        ? [
            {
              accessorKey: "org_number",
              header: ({ column }) => (
                <TableSortHeader column={column} title="Org. nummer" />
              ),
              cell: ({ row }) => <div>{row.original.org_number}</div>,
            } as ColumnDef<Company>,

            {
              accessorKey: "responsible",
              header: ({ column }) => (
                <TableSortHeader column={column} title="Ansvarlig" />
              ),
              cell: ({ row }) => <div>{row.original.responsible}</div>,
            } as ColumnDef<Company>,

            {
              accessorKey: "contact",
              header: ({ column }) => (
                <TableSortHeader column={column} title="Kontaktperson" />
              ),
              cell: ({ row }) => {
                console.log("Kontaktperson i raden:", row.original.contact);
                return <div>{row.original.contact || "Ingen kontakt"}</div>;
              },
            } as ColumnDef<Company>,
          ]
        : []),

      {
        accessorKey: "description",
        header: "Beskrivelse",
        cell: ({ row }) => (
          <div className="max-w-xs truncate">
            {row.original.description || "Ingen beskrivelse"}
          </div>
        ),
      },
      {
        accessorKey: "key_account",
        header: "Key Account",
        cell: ({ row }) => (
          <div>
            {row.original.key_account ? (
              <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 flex items-center gap-1 w-fit">
                <Star className="w-3 h-3" />
                Key Account
              </Badge>
            ) : (
              <span className="text-gray-500">-</span>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const company = row.original;
          return isAdmin ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="sr-only">Åpne meny</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => handleEditClick(e, company)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Rediger
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={(e) => handleDeleteClick(e, company)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Slett
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null;
        },
      },
    ],
    [isAdmin]
  );

  // Handle row click to view company details
  const handleRowClick = (company: Company) => {
    router.push(`/bedrifter/${company.id}`);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-xl font-semibold">Bedrifter</h2>
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Søk etter bedrifter..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            {isAdmin && (
              <Button
                onClick={() => router.push("/bedrifter/ny")}
                className="whitespace-nowrap bg-tpBlue text-white border-tpBlue hover:bg-white hover:text-tpBlue"
                variant="outline"
              >
                <Plus className="mr-2 h-4 w-4" /> Ny bedrift
              </Button>
            )}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredCompanies}
          onRowClick={handleRowClick}
        />

        {filteredCompanies.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Ingen bedrifter funnet. Prøv å justere søket ditt.
            </p>
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
            <AlertDialogDescription>
              Dette vil permanent slette bedriften{" "}
              <strong>{companyToDelete?.company_name}</strong>. Denne handlingen
              kan ikke angres.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Slett
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
