import { useMemo, useState } from "react";
import { type ViewMode, type SortOption } from "../shared/types";
import { useParams } from "react-router";
import { useBoardStore } from "@/shared/stores/useBoardStore";
import { WorkspaceContext, WorkspaceDisplayContext } from "../shared/context";

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
    console.log("%cWorkspaceContextProvider rendered", "color: green;");
    
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recent');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const { workspaceId } = useParams<{ workspaceId: string }>();
    const { boards } = useBoardStore();

    const workspaceBoards = boards.filter(
        (board) => board.workspaceId === workspaceId
    );

    const filteredAndSortedBoards = useMemo(() => {
        const filtered = workspaceBoards.filter(
        (board) => 
            board.title.toLowerCase().includes(searchQuery.toLowerCase()) || board.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        switch (sortBy) {
            case 'az':
                return filtered.sort((a, b) => a.title.localeCompare(b.title));
            case 'za':
                return filtered.sort((a, b) => b.title.localeCompare(a.title));
            case 'recent':
                return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
            default:
                return filtered;
        }
    }, [workspaceBoards, searchQuery, sortBy]);

    const state = useMemo(() => ({
        searchQuery,
        sortBy,
        viewMode,
        boards: filteredAndSortedBoards
    }), [searchQuery, sortBy, viewMode, filteredAndSortedBoards]);

    const dispatch = useMemo(() => ({
        setSearchQuery,
        setSortBy,
        setViewMode
    }), []);

    return (
        <WorkspaceContext.Provider value={state}>
            <WorkspaceDisplayContext.Provider value={dispatch}>
                {children}
            </WorkspaceDisplayContext.Provider>
        </WorkspaceContext.Provider>
    );
}