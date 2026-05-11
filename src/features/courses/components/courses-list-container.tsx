"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { setLastTrigger } from "@/lib/focus-tracker";
import CreateCourses from "@/features/courses/components/CreateCourses";
import ImageLibrary from "@/features/file-library/components/ImageLibrary";

import { useCourseManagement } from "../hooks/use-course-management";
import { useCourseActions } from "../hooks/use-course-actions";

import { CoursesHeader } from "./courses-header";
import { CoursesFilters } from "./courses-filters";
import { CoursesGrid } from "./courses-grid";
import { CoursesTable } from "./courses-table";
import { CoursesLoadingSkeleton } from "./courses-loading-skeleton";
import { DeleteCourseDialog } from "./delete-course-dialog";

export function CoursesListContainer() {
  const {
    view,
    setView,
    searchQuery,
    setSearchQuery,
    sortKey,
    setSortKey,
    selectedLanguage,
    setSelectedLanguage,
    selectedCreator,
    setSelectedCreator,
    courses,
    coursesCount,
    isLoading,
    infinite,
    uniqueLanguages,
    uniqueCreators,
  } = useCourseManagement();

  const {
    courseToDelete,
    setCourseToDelete,
    handleEditCourse,
    handleCloneCourse,
    handleSaveCourseAsTemplate,
    confirmDeleteCourse,
    handleDeleteCourse,
    navigateToCourse,
  } = useCourseActions(() => infinite.refetch());

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [openImageLibrayModal, setOpenImageLibrayModal] = useState(false);
  const [NewCourseProfileImage, setNewCourseProfileImage] = useState("");
  const [NewCourseProfileImageId, setNewCourseProfileImageId] = useState("");

  const openNewCourseSheet = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) setLastTrigger(e.currentTarget as HTMLElement);
    setIsSheetOpen(true);
  };

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <CoursesHeader
        coursesCount={coursesCount}
        view={view}
        setView={setView}
        sortKey={sortKey}
        setSortKey={setSortKey}
        openNewCourseSheet={openNewCourseSheet}
      />

      <CoursesFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        selectedCreator={selectedCreator}
        setSelectedCreator={setSelectedCreator}
        uniqueLanguages={uniqueLanguages}
        uniqueCreators={uniqueCreators}
      />

      {isLoading && courses.length === 0 ? (
        <CoursesLoadingSkeleton />
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <h2 className="text-xl font-semibold">
            {searchQuery ||
            selectedLanguage !== "all" ||
            selectedCreator !== "all"
              ? "No courses match your filters."
              : "No courses yet."}
          </h2>
          <p className="text-muted-foreground mt-2">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : view === "grid" ? (
        <CoursesGrid
          courses={courses}
          navigateToCourse={navigateToCourse}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
        />
      ) : (
        <CoursesTable
          courses={courses}
          navigateToCourse={navigateToCourse}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
        />
      )}

      {infinite.hasNextPage && (
        <div className="flex justify-center mt-6">
          <Button
            variant="outline"
            onClick={() => infinite.fetchNextPage()}
            disabled={infinite.isFetchingNextPage}
          >
            {infinite.isFetchingNextPage ? "Loading…" : "Load More"}
          </Button>
        </div>
      )}

      <CreateCourses
        open={isSheetOpen}
        onOpenChange={() => setIsSheetOpen(false)}
        onCourseCreated={() => infinite.refetch()}
        setIsAssetLibraryOpen={() => setOpenImageLibrayModal(true)}
        newCourseAssetURL={NewCourseProfileImage}
        newCourseAssetId={NewCourseProfileImageId}
      />

      <DeleteCourseDialog
        course={courseToDelete}
        onClose={() => setCourseToDelete(null)}
        onConfirm={handleDeleteCourse}
      />

      {openImageLibrayModal && (
        <ImageLibrary
          isAssetLibraryOpen={openImageLibrayModal}
          setIsAssetLibraryOpen={setOpenImageLibrayModal}
          setNewCourseAssetURL={setNewCourseProfileImage}
          setNewCourseAssetId={setNewCourseProfileImageId}
          type="image"
        />
      )}
    </div>
  );
}
