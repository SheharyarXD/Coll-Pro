import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import { useDebounce } from "@/lib/utils.ts";
import { CaseStatus } from "@/types/hardCollection";
import { Search, X } from "lucide-react";
import React, { useEffect, useState } from "react";

/**
 * Case filters component
 *
 * Provides filtering options for the cases list
 */
export const CaseFilters: React.FC = () => {
  const { state, dispatch } = useHardCollectionContext();
  const { t } = useLanguage();
  const { agents: contextAgents } = useApp();
  const { caseFilters } = state;
  const [localSearch, setLocalSearch] = useState<string>(caseFilters.searchTerm);
  const [localRegion, setLocalRegion] = useState<string>(caseFilters.region || "");
  const [localDistrict, setLocalDistrict] = useState<string>(caseFilters.district || "");
  
  const [caseStatuses, setCaseStatuses] = useState<CaseStatus[]>([]);

  // Fetch case statuses on mount
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await apiClient.get<CaseStatus[]>(API_ENDPOINTS.CASE_STATUSES);
        
        if (response.success && response.data) {
          setCaseStatuses(Array.isArray(response.data) ? response.data : []);
        } else {
          console.error('Failed to fetch case statuses:', response.error);
          setCaseStatuses([]);
        }
      } catch (error) {
        console.error('Failed to fetch case statuses:', error);
        setCaseStatuses([]);
      }
    };
    fetchStatuses();
  }, []);

  const agentsForSelect = React.useMemo(() => {
    const list = Array.isArray(contextAgents) ? contextAgents : [];
    const roleOf = (user: any): string | undefined => {
      if (!user) return undefined;
      if (typeof user.role === "string") return user.role;
      return user.role_slug ?? user.role?.slug ?? user.role?.name;
    };

    const collectors = list.filter((user) => {
      const role = roleOf(user);
      return !role || role === "collector" || role === "agent" || role === "user";
    });
    return (collectors.length > 0 ? collectors : list).map((u: any) => ({
      id: String(u.id ?? ""),
      name: String(u.name ?? u.email ?? u.username ?? u.id ?? ""),
    }));
  }, [contextAgents]);

  const debouncedSearchDispatch = useDebounce((value: string) => {
    dispatch({ type: "SET_CASE_FILTERS", payload: { searchTerm: value } });
  }, 400);

  const debouncedRegionDispatch = useDebounce((value: string) => {
    dispatch({ type: "SET_CASE_FILTERS", payload: { region: value } });
  }, 400);

  const debouncedDistrictDispatch = useDebounce((value: string) => {
    dispatch({ type: "SET_CASE_FILTERS", payload: { district: value } });
  }, 400);

  const commitRegion = (value: string) => {
    debouncedRegionDispatch.cancel();
    dispatch({ type: "SET_CASE_FILTERS", payload: { region: value } });
  };

  const commitDistrict = (value: string) => {
    debouncedDistrictDispatch.cancel();
    dispatch({ type: "SET_CASE_FILTERS", payload: { district: value } });
  };

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    debouncedSearchDispatch(value);
  };

  const handleStatusFilterChange = (value: string) => {
    dispatch({
      type: "SET_CASE_FILTERS",
      payload: { statusFilter: value },
    });
  };

  const handlePriorityFilterChange = (value: string) => {
    dispatch({
      type: "SET_CASE_FILTERS",
      payload: { priorityFilter: value },
    });
  };

  const handleStageFilterChange = (value: string) => {
    dispatch({
      type: "SET_CASE_FILTERS",
      payload: { stageFilter: value },
    });
  };

  const handleCollectorFilterChange = (value: string) => {
    dispatch({
      type: "SET_CASE_FILTERS",
      payload: { collectorFilter: value },
    });
  };

  const handleRegionFilterChange = (value: string) => {
    setLocalRegion(value);
    debouncedRegionDispatch(value);
  };

  const handleDistrictFilterChange = (value: string) => {
    setLocalDistrict(value);
    debouncedDistrictDispatch(value);
  };

  const clearFilters = () => {
    debouncedSearchDispatch.cancel();
    debouncedRegionDispatch.cancel();
    debouncedDistrictDispatch.cancel();
    dispatch({
      type: "SET_CASE_FILTERS",
      payload: {
        searchTerm: "",
        statusFilter: "all",
        priorityFilter: "all",
        stageFilter: "all",
        collectorFilter: "all",
        region: "",
        district: "",
      },
    });
    setLocalSearch("");
    setLocalRegion("");
    setLocalDistrict("");
  };

  // Keep local search input in sync if filters are reset externally
  useEffect(() => {
    if (caseFilters.searchTerm !== localSearch) {
      setLocalSearch(caseFilters.searchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseFilters.searchTerm]);

  // Keep local region/district inputs in sync if filters are updated externally
  useEffect(() => {
    const next = caseFilters.region || "";
    if (next !== localRegion) {
      setLocalRegion(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseFilters.region]);

  useEffect(() => {
    const next = caseFilters.district || "";
    if (next !== localDistrict) {
      setLocalDistrict(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseFilters.district]);

  const regionFilterActive = !!caseFilters.region?.trim();
  const districtFilterActive = !!caseFilters.district?.trim();

  const hasActiveFilters =
    caseFilters.searchTerm ||
    caseFilters.statusFilter !== "all" ||
    caseFilters.priorityFilter !== "all" ||
    caseFilters.stageFilter !== "all" ||
    caseFilters.collectorFilter !== "all" ||
    regionFilterActive ||
    districtFilterActive;

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 bg-gray-50 rounded-lg">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder={t("label.debtor_account_placeholder") || "Search debtor or account..."}
          value={localSearch}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Region Filter */}
      <Input
        placeholder={t("label.region") || "Region"}
        value={localRegion}
        onChange={(e) => handleRegionFilterChange(e.target.value)}
        onBlur={() => commitRegion(localRegion)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitRegion(localRegion);
          }
        }}
        className="w-full sm:w-20"
        aria-label={t("label.region") || "Region"}
      />

      {/* District Filter */}
      <Input
        placeholder={t("label.district") || "District"}
        value={localDistrict}
        onChange={(e) => handleDistrictFilterChange(e.target.value)}
        onBlur={() => commitDistrict(localDistrict)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitDistrict(localDistrict);
          }
        }}
        className="w-full sm:w-40"
        aria-label={t("cases.filters.district") || "District"}
      />

      {/* Status Filter */}
      <Select
        value={caseFilters.statusFilter}
        onValueChange={handleStatusFilterChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue
            placeholder={t("label.all_statuses") || "Status"}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {t("label.all_statuses") || "All statuses"}
          </SelectItem>
          {caseStatuses.map((status) => (
            <SelectItem key={status.id} value={status.id.toString()}>
              {status.description}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Priority Filter */}
      <Select
        value={caseFilters.priorityFilter}
        onValueChange={handlePriorityFilterChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue
            placeholder={t("label.sort_by") || "Priority"}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {t("label.hard_collection_filters_all_priorities") || "All priorities"}
          </SelectItem>
          <SelectItem value="low">
            {t("label.low") || "Low"}
          </SelectItem>
          <SelectItem value="medium">
            {t("label.medium") || "Medium"}
          </SelectItem>
          <SelectItem value="high">
            {t("label.high") || "High"}
          </SelectItem>
          <SelectItem value="urgent">
            {t("label.urgent") || "Urgent"}
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Stage Filter */}
      <Select
        value={caseFilters.stageFilter}
        onValueChange={handleStageFilterChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue
            placeholder={t("button.hard_collection_view_label") || "Stage"}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {t("button.overview") || "All stages"}
          </SelectItem>
          <SelectItem value="pre_legal">
            {t("label.hard_collection_dialogs_case_details_stages_pre_legal") || "Pre Legal"}
          </SelectItem>
          <SelectItem value="legal_notice">
            {t("label.legal_notice") || "Legal Notice"}
          </SelectItem>
          <SelectItem value="legal_action">
            {t("label.legal_action") || "Legal Action"}
          </SelectItem>
          <SelectItem value="judgment">
            {t("label.judgment") || "Judgment"}
          </SelectItem>
          <SelectItem value="enforcement">
            {t("label.enforcement") || "Enforcement"}
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Collector Filter */}
      <Select
        value={caseFilters.collectorFilter}
        onValueChange={handleCollectorFilterChange}
      >
        <SelectTrigger className="w-full sm:w-40">
          <SelectValue placeholder={t("label.team") || "Collector"} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {t("label.hard_collection_filters_all_agents") || "All collectors"}
          </SelectItem>
          {agentsForSelect.length > 0 ? (
            agentsForSelect.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.name}
              </SelectItem>
            ))
          ) : (
            <SelectItem value="no_agents" disabled>
              {t("label.loading_agents") || "Loading agents..."}
            </SelectItem>
          )}
        </SelectContent>
      </Select>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="outline" size="sm" onClick={clearFilters}>
          <X className="h-4 w-4 mr-2" />
          {t("button.clear") || "Clear"}
        </Button>
      )}
    </div>
  );
};
