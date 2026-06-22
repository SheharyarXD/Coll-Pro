import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileX, AlertCircle, Plus } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No data available",
  description = "There's nothing to display here yet.",
  action,
  icon,
  className = "",
}) => {
  const { t } = useLanguage();
  const defaultIcon = <FileX className="h-12 w-12 text-muted-foreground" />;

  return (
    <Card className={`w-full ${className}`}>
      <CardContent className="flex flex-col items-center justify-center p-8 text-center">
        <div className="mb-4">{icon || defaultIcon}</div>
        <CardTitle className="mb-2 text-lg">{title}</CardTitle>
        <CardDescription className="mb-4 max-w-md">
          {description}
        </CardDescription>
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  );
};

export const NoDataFound: React.FC<{ message?: string }> = ({
  message = "No data found",
}) => {
  const { t } = useLanguage();
  return (
    <EmptyState
      title={t("label.no_data_found")}
      description={message}
      icon={<AlertCircle className="h-12 w-12 text-muted-foreground" />}
    />
  );
};

export const EmptyList: React.FC<{
  title?: string;
  description?: string;
  onAdd?: () => void;
}> = ({
  title = "No items yet",
  description = "Get started by adding your first item.",
  onAdd,
}) => {
  const { t } = useLanguage();
  return (
    <EmptyState
      title={title}
      description={description}
      icon={<Plus className="h-12 w-12 text-muted-foreground" />}
      action={
        onAdd && (
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t("button.add_item")}
          </button>
        )
      }
    />
  );
};

export default EmptyState;
