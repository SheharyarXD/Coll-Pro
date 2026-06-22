import React from "react";
import { CaseDetailsDialog } from "./CaseDetailsDialog";
import { CallDetailsDialog } from "./CallDetailsDialog";
import { MakeCallDialog } from "./MakeCallDialog";
import { FieldTaskDetailsDialog } from "./FieldTaskDetailsDialog";
import { CreateFieldTaskDialog } from "./CreateFieldTaskDialog";
import { EditFieldTaskDialog } from "./EditFieldTaskDialog";
import { JobSheetDialog } from "./JobSheetDialog";

/**
 * Container for all Hard Collection dialogs
 *
 * Manages the display of various modal dialogs used throughout the application
 */
export const HardCollectionDialogs: React.FC = () => {
  return (
    <>
      <CaseDetailsDialog />
      <CallDetailsDialog />
      <MakeCallDialog />
      <FieldTaskDetailsDialog />
      <CreateFieldTaskDialog />
      <EditFieldTaskDialog />
      <JobSheetDialog />
    </>
  );
};
